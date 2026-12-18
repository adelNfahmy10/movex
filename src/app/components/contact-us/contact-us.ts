import {
  AfterViewInit,
  Component,
  ElementRef,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { catchError, map, switchMap, throwError } from 'rxjs';

import { ContactUsService } from '../../core/services/contact-us/contact-us-service';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.scss',
})
export class ContactUs implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  private readonly contactUsService = inject(ContactUsService);

  @ViewChild('contactVideo')
  private contactVideo?: ElementRef<HTMLVideoElement>;

  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly submitted = signal(false);
  readonly isSubmitting = signal(false);
  readonly submitError = signal('');

  readonly eventTypes = [
    'Graduation Ceremony',
    'Corporate Event',
    'Conference',
    'Product Launch',
    'Brand Activation',
    'Special Event',
    'Other',
  ];

  readonly budgetRanges = [
    'Under 50,000 EGP',
    '50,000 – 100,000 EGP',
    '100,000 – 250,000 EGP',
    '250,000 – 500,000 EGP',
    '500,000+ EGP',
    'Not decided yet',
  ];

  readonly inquiryForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],

    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],

    phone: [
      '',
      [Validators.required, Validators.pattern(/^(?=(?:\D*\d){8,15}\D*$)\+?[\d\s()-]+$/)],
    ],

    company: ['', Validators.maxLength(150)],
    eventType: ['', Validators.required],
    eventDate: [''],
    budget: [''],

    message: ['', [Validators.required, Validators.minLength(15), Validators.maxLength(1000)]],
  });

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.initializeVideo();
  }

  private initializeVideo(): void {
    const video = this.contactVideo?.nativeElement;

    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;

    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('autoplay', '');

    const playVideo = (): void => {
      video.muted = true;
      video.volume = 0;

      video.play().catch(() => {
        // Browser autoplay restrictions may prevent playback.
      });
    };

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      playVideo();
    } else {
      video.addEventListener('canplay', playVideo, {
        once: true,
      });

      video.load();
    }
  }

  get f() {
    return this.inquiryForm.controls;
  }

  submitInquiry(): void {
    if (!this.isBrowser || this.submitted() || this.isSubmitting()) {
      return;
    }

    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      void this.showValidationAlert();
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set('');

    const data = this.inquiryForm.getRawValue();

    console.log('🚀 Starting inquiry submission...');

    this.contactUsService
      // STEP 1: Save inquiry in Firebase.
      .saveInquiry(data)
      .pipe(
        catchError((error) => {
          console.error('❌ Firebase save failed:', error);

          return throwError(() => ({
            originalError: error,
            stage: 'firestore-save',
            inquirySaved: false,
          }));
        }),

        // STEP 2: Only after saving successfully, send email.
        switchMap((documentId) => {
          console.log('✅ Inquiry saved in Firebase:', documentId);

          return this.contactUsService.sendEmail(data, documentId).pipe(
            map((response) => ({
              documentId,
              emailSent: true,
              statusUpdated: response.statusUpdated !== false,
            })),

            catchError((emailError) => {
              console.error('❌ Email sending failed:', emailError);

              return throwError(() => ({
                originalError: emailError,
                documentId,
                stage: 'email-send',
                inquirySaved: true,
              }));
            }),
          );
        }),
      )
      .subscribe({
        next: (result) => {
          console.log('🎉 Inquiry completed:', result.documentId);

          if (!result.statusUpdated) {
            console.warn('Email was sent, but sentEmail could not be updated in Firebase.');
          }

          this.submitted.set(true);
          this.inquiryForm.disable();
          this.isSubmitting.set(false);

          void this.showSuccessAlert();
        },

        error: (error) => {
          console.error('❌ Inquiry submission failed:', error);

          const inquirySaved = error?.inquirySaved === true;
          const stage = error?.stage;

          this.submitError.set(
            inquirySaved
              ? 'Your inquiry was saved, but we could not send the notification email. Please contact our team if you need immediate assistance.'
              : 'We could not save your inquiry. Please try again.',
          );

          this.isSubmitting.set(false);

          if (stage === 'firestore-save') {
            console.error('Problem location: Firebase document creation.');
          } else if (stage === 'email-send') {
            console.error('Problem location: Brevo API request.');
          }

          void this.showErrorAlert(inquirySaved);
        },
      });
  }

  private async showValidationAlert(): Promise<void> {
    const Swal = (await import('sweetalert2')).default;

    await Swal.fire({
      icon: 'warning',
      title: 'Incomplete Information',
      text: 'Please check the required fields and make sure all information is valid.',
      confirmButtonText: 'Got it',
      customClass: { popup: 'movex-swal' },
      buttonsStyling: false,
      showCloseButton: true,
    });
  }

  private async showSuccessAlert(): Promise<void> {
    const Swal = (await import('sweetalert2')).default;

    await Swal.fire({
      icon: 'success',
      title: 'Inquiry Submitted!',
      text: 'Thank you for contacting MOVEX. Your inquiry has been received successfully. Our team will get back to you soon.',
      confirmButtonText: 'Perfect!',
      customClass: { popup: 'movex-swal' },
      buttonsStyling: false,
      showCloseButton: true,
    });
  }

  private async showErrorAlert(inquirySaved = false): Promise<void> {
    const Swal = (await import('sweetalert2')).default;

    await Swal.fire({
      icon: 'error',
      title: inquirySaved ? 'Inquiry Saved - Email Pending' : 'Submission Failed',

      text: inquirySaved
        ? 'Your inquiry was saved successfully, but the notification email could not be sent. Please contact our team if your request is urgent.'
        : 'We could not save your inquiry. Please try again.',

      confirmButtonText: 'Got it',
      customClass: { popup: 'movex-swal' },
      buttonsStyling: false,
      showCloseButton: true,
    });
  }

  resetForm(): void {
    this.inquiryForm.enable();
    this.inquiryForm.reset();

    this.submitted.set(false);
    this.isSubmitting.set(false);
    this.submitError.set('');
  }
}

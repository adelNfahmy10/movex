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
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { catchError, map, switchMap, throwError } from 'rxjs';

import { ContactUsService } from '../../core/services/contact-us/contact-us-service';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.scss',
})
export class ContactUs implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  private readonly contactUsService = inject(ContactUsService);
  private readonly translate = inject(TranslateService);

  @ViewChild('contactVideo')
  private contactVideo?: ElementRef<HTMLVideoElement>;

  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly submitted = signal(false);
  readonly isSubmitting = signal(false);
  readonly submitError = signal('');

  // Keep the original values for Firebase.
  readonly eventTypes = [
    {
      value: 'Graduation Ceremony',
      key: 'CONTACT.FORM.EVENT_TYPES.GRADUATION',
    },
    {
      value: 'Corporate Event',
      key: 'CONTACT.FORM.EVENT_TYPES.CORPORATE',
    },
    {
      value: 'Conference',
      key: 'CONTACT.FORM.EVENT_TYPES.CONFERENCE',
    },
    {
      value: 'Product Launch',
      key: 'CONTACT.FORM.EVENT_TYPES.PRODUCT_LAUNCH',
    },
    {
      value: 'Brand Activation',
      key: 'CONTACT.FORM.EVENT_TYPES.BRAND_ACTIVATION',
    },
    {
      value: 'Special Event',
      key: 'CONTACT.FORM.EVENT_TYPES.SPECIAL',
    },
    {
      value: 'Other',
      key: 'CONTACT.FORM.EVENT_TYPES.OTHER',
    },
  ];

  // Keep the original values for Firebase.
  readonly budgetRanges = [
    {
      value: 'Under 50,000 EGP',
      key: 'CONTACT.FORM.BUDGETS.UNDER_50K',
    },
    {
      value: '50,000 – 100,000 EGP',
      key: 'CONTACT.FORM.BUDGETS.FROM_50K_TO_100K',
    },
    {
      value: '100,000 – 250,000 EGP',
      key: 'CONTACT.FORM.BUDGETS.FROM_100K_TO_250K',
    },
    {
      value: '250,000 – 500,000 EGP',
      key: 'CONTACT.FORM.BUDGETS.FROM_250K_TO_500K',
    },
    {
      value: '500,000+ EGP',
      key: 'CONTACT.FORM.BUDGETS.ABOVE_500K',
    },
    {
      value: 'Not decided yet',
      key: 'CONTACT.FORM.BUDGETS.NOT_DECIDED',
    },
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
      title: this.translate.instant('CONTACT.ALERTS.VALIDATION.TITLE'),
      text: this.translate.instant('CONTACT.ALERTS.VALIDATION.MESSAGE'),
      confirmButtonText: this.translate.instant('CONTACT.ALERTS.COMMON.CONFIRM'),
      customClass: { popup: 'movex-swal' },
      buttonsStyling: false,
      showCloseButton: true,
    });
  }

  private async showSuccessAlert(): Promise<void> {
    const Swal = (await import('sweetalert2')).default;

    await Swal.fire({
      icon: 'success',
      title: this.translate.instant('CONTACT.ALERTS.SUCCESS.TITLE'),
      text: this.translate.instant('CONTACT.ALERTS.SUCCESS.MESSAGE'),
      confirmButtonText: this.translate.instant('CONTACT.ALERTS.SUCCESS.CONFIRM'),
      customClass: { popup: 'movex-swal' },
      buttonsStyling: false,
      showCloseButton: true,
    });
  }

  private async showErrorAlert(inquirySaved = false): Promise<void> {
    const Swal = (await import('sweetalert2')).default;

    await Swal.fire({
      icon: 'error',

      title: this.translate.instant(
        inquirySaved ? 'CONTACT.ALERTS.ERROR.SAVED_TITLE' : 'CONTACT.ALERTS.ERROR.FAILED_TITLE',
      ),

      text: this.translate.instant(
        inquirySaved ? 'CONTACT.ALERTS.ERROR.SAVED_MESSAGE' : 'CONTACT.ALERTS.ERROR.FAILED_MESSAGE',
      ),

      confirmButtonText: this.translate.instant('CONTACT.ALERTS.COMMON.CONFIRM'),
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

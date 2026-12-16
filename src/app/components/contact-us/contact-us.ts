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

  @ViewChild('contactVideo')
  private contactVideo?: ElementRef<HTMLVideoElement>;

  readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly submitted = signal(false);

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

    // Force muted playback.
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
      video.addEventListener('canplay', playVideo, { once: true });
      video.load();
    }
  }

  get f() {
    return this.inquiryForm.controls;
  }

  submitInquiry(): void {
    if (!this.isBrowser || this.submitted()) return;

    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }

    let data = this.inquiryForm.value;

    console.log(data);

    // Connect Firebase or API submission here later.
    this.submitted.set(true);
  }

  resetForm(): void {
    this.inquiryForm.reset();
    this.submitted.set(false);
  }
}

import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslatePipe } from '@ngx-translate/core';

interface FaqItem {
  id: number;
  questionKey: string;
  answerKey: string;
}

@Component({
  selector: 'app-faqs',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './faqs.html',
  styleUrl: './faqs.scss',
})
export class Faqs implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  activeFaq: number | null = 1;

  readonly faqs: FaqItem[] = [
    {
      id: 1,
      questionKey: 'FAQ.QUESTIONS.EVENT_TYPES.QUESTION',
      answerKey: 'FAQ.QUESTIONS.EVENT_TYPES.ANSWER',
    },
    {
      id: 2,
      questionKey: 'FAQ.QUESTIONS.FULL_SERVICE.QUESTION',
      answerKey: 'FAQ.QUESTIONS.FULL_SERVICE.ANSWER',
    },
    {
      id: 3,
      questionKey: 'FAQ.QUESTIONS.TIMELINE.QUESTION',
      answerKey: 'FAQ.QUESTIONS.TIMELINE.ANSWER',
    },
    {
      id: 4,
      questionKey: 'FAQ.QUESTIONS.BUDGET.QUESTION',
      answerKey: 'FAQ.QUESTIONS.BUDGET.ANSWER',
    },
    {
      id: 5,
      questionKey: 'FAQ.QUESTIONS.VENUE_EQUIPMENT.QUESTION',
      answerKey: 'FAQ.QUESTIONS.VENUE_EQUIPMENT.ANSWER',
    },
    {
      id: 6,
      questionKey: 'FAQ.QUESTIONS.GET_STARTED.QUESTION',
      answerKey: 'FAQ.QUESTIONS.GET_STARTED.ANSWER',
    },
  ];

  private gsapContext?: { revert: () => void };
  private destroyed = false;

  toggleFaq(id: number): void {
    this.activeFaq = this.activeFaq === id ? null : id;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      void this.initializeAnimations();
    });
  }

  private async initializeAnimations(): Promise<void> {
    try {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (this.destroyed) return;

      gsap.registerPlugin(ScrollTrigger);

      const root = this.elementRef.nativeElement;

      const context = gsap.context(() => {
        gsap.from('.faqs-intro > *', {
          y: 45,
          opacity: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.faqs-layout',
            start: 'top 78%',
            once: true,
          },
        });

        gsap.from('.faq-item', {
          y: 30,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.faqs-list',
            start: 'top 82%',
            once: true,
          },
        });

        gsap.from('.faqs-bottom > *', {
          y: 20,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.faqs-bottom',
            start: 'top 90%',
            once: true,
          },
        });
      }, root);

      if (this.destroyed) {
        context.revert();
        return;
      }

      this.gsapContext = context;
      ScrollTrigger.refresh();
    } catch (error) {
      console.warn('FAQs animation initialization failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.gsapContext?.revert();
    this.gsapContext = undefined;
  }
}

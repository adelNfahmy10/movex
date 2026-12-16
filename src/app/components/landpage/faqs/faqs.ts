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

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faqs',
  standalone: true,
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
      question: 'What types of events do you organize?',
      answer:
        'We specialize in graduation ceremonies, corporate events, conferences, product launches, brand activations, and special celebrations. Every event is approached with a creative concept and a tailored production plan.',
    },
    {
      id: 2,
      question: 'Do you handle the entire event from start to finish?',
      answer:
        'Absolutely. We manage the complete journey, from concept development and creative direction to design, planning, logistics, technical production, and on-ground execution.',
    },
    {
      id: 3,
      question: 'How early should we contact MOVEX?',
      answer:
        'The earlier, the better. Reaching out a few months in advance gives us enough time to develop the concept, coordinate suppliers, plan logistics, and deliver every detail properly. For urgent projects, contact us and we will explore the possibilities.',
    },
    {
      id: 4,
      question: 'Can you work with our budget?',
      answer:
        'Yes. We work with different project scopes and budgets. Once we understand your vision and requirements, we can suggest a suitable production approach and prioritize what matters most.',
    },
    {
      id: 5,
      question: 'Do you provide venues and technical equipment?',
      answer:
        'We can coordinate venue requirements and production elements, including staging, lighting, sound, screens, and other technical needs as part of the overall event plan.',
    },
    {
      id: 6,
      question: 'How do we get started?',
      answer:
        'Simply get in touch through our contact section. Tell us a little about your event, your goals, and your expected timeline. Our team will take it from there and discuss the next steps with you.',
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

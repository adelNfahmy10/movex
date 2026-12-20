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

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  private gsapContext?: { revert: () => void };
  private destroyed = false;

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
        // Section heading
        gsap.from('.services-heading-top > *, .services-title-wrap > *', {
          y: 45,
          opacity: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.services-heading',
            start: 'top 78%',
            once: true,
          },
        });

        // Service cards reveal
        const cards = gsap.utils.toArray('.service-card', root) as HTMLElement[];

        cards.forEach((card, index) => {
          gsap.from(card, {
            y: 65,
            opacity: 0,
            duration: 1,
            delay: (index % 2) * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          });
        });

        // Image parallax
        const images = gsap.utils.toArray('.service-image', root) as HTMLElement[];

        images.forEach((image) => {
          gsap.fromTo(
            image,
            { yPercent: -5, scale: 1.08 },
            {
              yPercent: 5,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: image.closest('.service-card'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          );
        });

        // Bottom CTA
        gsap.from('.services-bottom > *', {
          y: 25,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.services-bottom',
            start: 'top 88%',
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
      console.warn('Services animation initialization failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.gsapContext?.revert();
    this.gsapContext = undefined;
  }
}

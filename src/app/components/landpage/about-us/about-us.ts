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
  selector: 'app-about-us',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  private gsapContext?: { revert: () => void };
  private scrollTriggers: Array<{ kill: () => void }> = [];

  private destroyed = false;
  private reducedMotion = false;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (this.reducedMotion) return;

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
        // Section introduction
        gsap.from('.about-eyebrow, .about-heading-line', {
          y: 65,
          opacity: 0,
          duration: 1,
          stagger: 0.13,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: '.about-intro',
            start: 'top 78%',
            once: true,
          },
        });

        // Main story
        gsap.from('.about-story-copy > *', {
          y: 35,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-story',
            start: 'top 72%',
            once: true,
          },
        });

        gsap.from('.about-visual-frame', {
          clipPath: 'inset(0 0 100% 0)',
          scale: 1.08,
          duration: 1.35,
          ease: 'power4.inOut',
          scrollTrigger: {
            trigger: '.about-story',
            start: 'top 70%',
            once: true,
          },
        });

        // Vision and mission
        gsap.from('.about-purpose-item', {
          y: 55,
          opacity: 0,
          duration: 0.95,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-purpose',
            start: 'top 75%',
            once: true,
          },
        });

        // Values
        gsap.from('.about-value', {
          y: 45,
          opacity: 0,
          duration: 0.8,
          stagger: 0.13,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-values',
            start: 'top 75%',
            once: true,
          },
        });

        // Approach timeline
        const approachItems = gsap.utils.toArray<HTMLElement>('.approach-item', root);

        approachItems.forEach((item) => {
          gsap.from(item, {
            x: -35,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 82%',
              once: true,
            },
          });
        });

        const progressLine = root.querySelector('.approach-progress') as HTMLElement | null;

        if (progressLine) {
          gsap.fromTo(
            progressLine,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.about-approach',
                start: 'top 65%',
                end: 'bottom 70%',
                scrub: 1,
              },
            },
          );
        }

        // Closing statement
        gsap.from('.about-promise-content > *', {
          y: 45,
          opacity: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-promise',
            start: 'top 75%',
            once: true,
          },
        });

        // Decorative parallax
        gsap.to('.about-visual-orbit', {
          rotate: 35,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-story',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        });
      }, root);

      this.gsapContext = context;
    } catch (error) {
      console.warn('About Us animation initialization failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;

    this.scrollTriggers.forEach((trigger) => trigger.kill());
    this.scrollTriggers = [];

    this.gsapContext?.revert();
  }
}

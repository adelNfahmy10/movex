import { AfterViewInit, Component, OnDestroy, PLATFORM_ID, inject } from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  imports: [RouterLink, TranslatePipe],
})
export class Footer implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private gsapContext?: { revert: () => void };

  readonly currentYear = new Date().getFullYear();

  async ngAfterViewInit(): Promise<void> {
    if (!this.isBrowser) return;

    try {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      gsap.registerPlugin(ScrollTrigger);

      const root = document.querySelector('.movex-footer');
      if (!root) return;

      this.gsapContext = gsap.context(() => {
        const mainContent = root.querySelector('.footer-main-content');
        const bottomContent = root.querySelector('.footer-bottom');

        const hasScrollableContent =
          document.documentElement.scrollHeight > window.innerHeight + 10;

        if (!hasScrollableContent) {
          gsap.set([mainContent, bottomContent], {
            clearProps: 'all',
          });
          return;
        }

        gsap.fromTo(
          mainContent,
          {
            y: 35,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 95%',
              once: true,
            },
          },
        );

        gsap.fromTo(
          bottomContent,
          {
            y: 15,
            autoAlpha: 0,
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.7,
            delay: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 95%',
              once: true,
            },
          },
        );
      }, root);

      ScrollTrigger.refresh();
    } catch (error) {
      console.error('Footer animation initialization failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.gsapContext?.revert();
    this.gsapContext = undefined;
  }

  scrollToTop(): void {
    if (!this.isBrowser) return;

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  navigateTo(target: string): void {
    if (!this.isBrowser) return;

    if (target === 'home') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });

      return;
    }

    document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
}

import { AfterViewInit, Component, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  imports: [RouterLink],
})
export class Footer implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private gsapContext?: { revert: () => void };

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
        gsap.from('.footer-main-content', {
          y: 55,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true,
          },
        });

        gsap.from('.footer-bottom', {
          y: 20,
          opacity: 0,
          duration: 0.8,
          delay: 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true,
          },
        });
      }, root);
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

  readonly currentYear = new Date().getFullYear();
}

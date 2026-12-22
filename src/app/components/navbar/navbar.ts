import { Component, HostListener, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../core/services/language/language-service';

interface NavLink {
  key: string;
  target: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  imports: [RouterLink, TranslatePipe],
})
export class Navbar {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly languageService = inject(LanguageService);

  readonly isScrolled = signal(false);
  readonly isMenuOpen = signal(false);
  readonly activeSection = signal('home');

  readonly links: NavLink[] = [
    { key: 'NAV.HOME', target: 'home' },
    { key: 'NAV.FEATURES', target: 'features' },
    { key: 'NAV.OUR_WORK', target: 'our-work' },
    { key: 'NAV.ABOUT', target: 'about-us' },
    { key: 'NAV.FAQS', target: 'faqs' },
  ];

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.isBrowser) return;

    this.isScrolled.set(window.scrollY > 40);
    this.updateActiveSection();
  }

  toggleMenu(): void {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  toggleLanguage(): void {
    this.languageService.toggleLanguage();
    this.closeMenu();
  }

  navigateTo(target: string): void {
    if (!this.isBrowser) return;

    this.closeMenu();

    if (target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  private updateActiveSection(): void {
    const sections = this.links
      .map((link) => document.getElementById(link.target))
      .filter((section): section is HTMLElement => !!section);

    let current = 'home';
    const offset = window.innerHeight * 0.35;

    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) {
        current = section.id;
      }
    }

    this.activeSection.set(current);
  }
}

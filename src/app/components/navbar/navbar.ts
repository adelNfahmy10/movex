import { Component, HostListener, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

interface NavLink {
  label: string;
  target: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  imports: [RouterLink],
})
export class Navbar {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly isScrolled = signal(false);
  readonly isMenuOpen = signal(false);
  readonly activeSection = signal('home');

  readonly links: NavLink[] = [
    { label: 'Home', target: 'home' },
    { label: 'About', target: 'about-us' },
    { label: 'Services', target: 'services' },
    { label: 'Our Work', target: 'our-work' },
    { label: 'FAQs', target: 'faqs' },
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

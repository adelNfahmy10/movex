import { Component, HostListener, afterNextRender, inject, signal } from '@angular/core';

import { RouterOutlet } from '@angular/router';

import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';
import { LanguageService } from './core/services/language/language-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('movex');

  readonly showScrollTop = signal(false);

  private readonly languageService = inject(LanguageService);

  constructor() {
    afterNextRender(() => {
      this.languageService.init();
    });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.showScrollTop.set(window.scrollY > 400);
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
}

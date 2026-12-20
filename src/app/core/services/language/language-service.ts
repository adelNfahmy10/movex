import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type AppLanguage = 'en' | 'ar';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly storageKey = 'movex-language';

  readonly currentLanguage = signal<AppLanguage>('en');

  readonly isArabic = signal(false);

  init(): void {
    this.translate.addLangs(['en', 'ar']);

    const savedLanguage = this.getSavedLanguage();

    this.setLanguage(savedLanguage, false);
  }

  setLanguage(language: AppLanguage, persist = true): void {
    this.currentLanguage.set(language);
    this.isArabic.set(language === 'ar');

    this.document.documentElement.lang = language;
    this.document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

    this.translate.use(language).subscribe();

    if (persist && isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, language);
    }
  }

  toggleLanguage(): void {
    this.setLanguage(this.currentLanguage() === 'en' ? 'ar' : 'en');
  }

  private getSavedLanguage(): AppLanguage {
    if (!isPlatformBrowser(this.platformId)) {
      return 'en';
    }

    const saved = localStorage.getItem(this.storageKey);

    return saved === 'ar' ? 'ar' : 'en';
  }
}

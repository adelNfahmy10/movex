import { Injectable } from '@angular/core';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';

import { Observable, of } from 'rxjs';

import en from '../../public/i18n/en.json';
import ar from '../../public/i18n/ar.json';

@Injectable({
  providedIn: 'root',
})
export class StaticTranslateLoader extends TranslateLoader {
  override getTranslation(lang: string): Observable<TranslationObject> {
    return of(lang === 'ar' ? ar : en);
  }
}

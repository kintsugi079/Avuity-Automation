import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { Language } from '../../commons/i18n.model';
import { StorageService } from '../storage/storage.service';

@Injectable({
  providedIn: 'root'
})
export class I18nService {

  languages: Language[] = [];

  // Central locale stream for date/intl consumers
  private localeSubject = new BehaviorSubject<string>('en-US');
  public locale$ = this.localeSubject.asObservable();

  constructor(
    private storage: StorageService,
    private translate: TranslateService
  ) {
    this.loadLanguages();
  }

  getLocale(): string {
    return this.translate.currentLang || this.localeSubject.value || 'en-US';
  }

  private loadLanguages(): void {
    this.storage.getAllLanguages().then((languages: Language[]) => {
      if (languages?.length) {
        this.setLanguages(languages);
      }
    });
  }

  private setLanguages(languages: Language[]): void {
    this.languages = languages;
  }

  storeLanguages(languages: Language[]): void {
    this.setLanguages(languages);
    this.storage.setAllLanguages(languages);
  }

  setFallbackLang(lang: string): void {
    this.translate.setFallbackLang(lang);
  }

  changeLanguage(lang: Language): void {
    const code = lang?.TranslationFile || 'en-US';
    this.setFallbackLang(code);
    // Actively switch translation language and emit locale for consumers
    this.translate.use(code);
    this.localeSubject.next(code);
    this.storage.setLanguage(lang);
  }

}

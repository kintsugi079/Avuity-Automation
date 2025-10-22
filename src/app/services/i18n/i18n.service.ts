import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Language } from '../../commons/i18n.model';
import { StorageService } from '../storage/storage.service';

@Injectable({
  providedIn: 'root'
})
export class I18nService {

  languages: Language[] = [];

  constructor(
    private storage: StorageService,
    private translate: TranslateService
  ) {
    this.loadLanguages();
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
    this.setFallbackLang(lang.TranslationFile);
    this.storage.setLanguage(lang);
  }

}

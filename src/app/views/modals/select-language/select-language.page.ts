import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { Language } from '../../../commons/i18n.model';
import { I18nService } from '../../../services/i18n/i18n.service';

@Component({
  standalone: true,
  selector: 'select-language-page',
  templateUrl: './select-language.page.html',
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class SelectLanguagePage {

  get languages(): Language[] {
    return this.i18n.languages;
  }

  constructor(
    private i18n: I18nService,
    private modalController: ModalController
  ) { }

  changeLanguage(lang: Language): void {
    this.i18n.changeLanguage(lang);
    this.modalController.dismiss();
  }

}

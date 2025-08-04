import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Language } from '../../../commons/i18n.model';
import { I18nService } from '../../../services/i18n/i18n.service';

@Component({
  standalone: false,
  selector: 'select-language',
  templateUrl: './select-language.html',
  styleUrls: ['./select-language.scss']
})
export class SelectLanguage {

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

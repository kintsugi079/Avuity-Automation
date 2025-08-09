import { Injectable, Injector } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs';
import { BaseService } from '../../commons/base.service';

@Injectable({
  providedIn: 'root'
})
export class AlertService extends BaseService {

  alertCount: string = '0';

  constructor(
    injector: Injector,
    private alert: AlertController,
    private translate: TranslateService
  ) {
    super(injector);
  }

  getAlertCount(): void {
    const url: string = 'community/alerts?type=count';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.alertCount = res?.count;
          }, error: this.errorFn
        }), 'alertCountSub');
  }

  refreshAlertCount(): void {
    this.alertCount = '0'
  }

  async simpleAlert(header: string, subtitle: string, message: string, buttonText: string, onOk?: () => void) {

    let translatedMessage = '', translatedButtonText = '', translatedSubtitle = '', translatedHeader = '';

    if (message && message !== '') {
      await this.translate.get(message).toPromise().then((res: string) => {
        translatedMessage = res;
      });
    }
    if (buttonText && buttonText !== '') {
      await this.translate.get(buttonText).toPromise().then((res: string) => {
        translatedButtonText = res;
      });
    }
    if (header && header !== '') {
      await this.translate.get(header).toPromise().then((res: string) => {
        translatedHeader = res;
      });
    }
    if (subtitle && subtitle !== '') {
      await this.translate.get(subtitle).toPromise().then((res: string) => {
        translatedSubtitle = res;
      });
    }
    const alert = await this.alert.create({
      header: translatedHeader,
      subHeader: translatedSubtitle,
      message: translatedMessage,
      buttons: [
        {
          text: translatedButtonText,
          handler: () => {
            if (onOk) {
              onOk();
            }
          }
        }
      ]
    });

    await alert.present();
  }

}

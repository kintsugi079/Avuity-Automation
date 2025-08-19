import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { ThemeService } from '../../../../services/theme/theme.service';

@Injectable()
export class BrandInfoBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  public busy$ = this.busySubject.asObservable();

  private brandInfoSubject = new Subject<any>();
  public brandInfo$ = this.brandInfoSubject.asObservable();

  constructor(injector: Injector, private theme: ThemeService) {
    super(injector);
  }

  loadBrandInfo(): void {
    this.loadingSubject.next(true);
    const url: string = `brand-info?client=${this.storage.organization}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const item = res.items[0];
          this.brandInfoSubject.next(item);
        },
        error: this.errorFn
      }), 'brandInfoSub');
  }

  saveBrandInfo(data: any, onComplete: () => void): void {
    this.busySubject.next(true);
    const logo = data.files.logo?.file;
    const mainLogo = data.files.mainLogo?.file;
    const formData = new FormData();
    formData.append('client', data.clientId);
    formData.append('color', data.color);
    formData.append('color2', data.color2);
    formData.append('supportConfigLink', data.supportConfigLink || '');
    formData.append('supportConfigEmail', data.supportConfigEmail || '');
    if (logo) {
      formData.append('Brand[logo]', logo);
    }
    if (mainLogo) {
      formData.append('Brand[mainLogo]', mainLogo);
    }
    const url: string = 'brand-info/update';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busySubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.showMessage('Brand Info saved successfully');

          const item = res.data;
          this.brandInfoSubject.next(item);

          const primaryColor = item.color;
          if (primaryColor) {
            this.storage.setTheme(primaryColor);
            this.theme.setTheme(primaryColor);
          }
          this.storage.setSupportLink(item.supportConfigLink);
          this.storage.setSupportEmail(item.supportConfigEmail);
          this.storage.setLogo(item.mainLogo || '../assets/logos/avuity-logo2.png');

          if (!data.supportConfigLink && item.supportConfigLink) {
            data.supportConfigLink = item.supportConfigLink;
          }

          if (onComplete) {
            onComplete();
          }
        },
        error: this.errorFn
      }), 'saveBrandInfoSub');
  }

}

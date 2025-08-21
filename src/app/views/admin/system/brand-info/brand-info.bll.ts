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

  get client(): string {
    return this.storage.organization;
  }

  constructor(injector: Injector, private theme: ThemeService) {
    super(injector);
  }

  loadBrandInfo(): void {
    this.loadingSubject.next(true);
    const url: string = `brand-info?client=${this.client}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const result = res.items[0];
          this.brandInfoSubject.next(result);
        },
        error: this.errorFn
      }), 'brandInfoSub');
  }

  saveBrandInfo(data: any): void {
    this.busySubject.next(true);
    const logo = data.files.logo?.file;
    const mainLogo = data.files.mainLogo?.file;
    const formData = new FormData();
    formData.append('client', this.client);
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

          const result = res.data;
          result.reset = true;
          data.supportConfigLink = result.supportConfigLink;
          this.brandInfoSubject.next(result);

          const primaryColor = result.color;
          if (primaryColor) {
            this.storage.setTheme(primaryColor);
            this.theme.setTheme(primaryColor);
          }
          this.storage.setSupportLink(result.supportConfigLink);
          this.storage.setSupportEmail(result.supportConfigEmail);
          this.storage.setLogo(result.mainLogo || '../assets/logos/avuity-logo2.png');
        },
        error: this.errorFn
      }), 'saveBrandInfoSub');
  }

}

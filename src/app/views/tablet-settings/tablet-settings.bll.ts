import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';

@Injectable()
export class TabletSettingsBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable()

  private floorsSubject = new Subject<any[]>();
  public floors$ = this.floorsSubject.asObservable();

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  async getAreaListDetail(areaIds: string[]): Promise<any[]> {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url: string = `assets/get-area-list-detail?areaIds=${areaIds}`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res.items);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    });
  }

  async getTabletSettingsByArea(areaIds: string[]): Promise<any[]> {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url: string = `tablet-settings/get-settings-by-area?areaIds=${areaIds}`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res.items);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    });
  }

  createTabletSettings(data: any): Promise<any> {
    const formData = new FormData();
    if (data.id) {
      formData.append('id', data.id);
    }
    formData.append('AreaId', data.AreaId);
    formData.append('roomLabel', data.roomLabel);
    formData.append('o365Name', data.o365Name);
    formData.append('accidentalBooking', data.accidentalBooking);
    formData.append('confirmUser', data.confirmUser ? '1' : '0');
    formData.append('showBookedBy', data.showBookedBy ? '1' : '0');
    formData.append('isUserInviteEnabled', data.isUserInviteEnabled ? '1' : '0');
    formData.append('isTeamsMeetingEnabled', data.isTeamsMeetingEnabled ? '1' : '0');
    formData.append('tabletUrl', data.tabletUrl);

    const url: string = 'tablet-settings/create-update-settings';
    return new Promise(async (resolve, reject) => {
      this.api.post(url, formData)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            resolve(res)
          },
          error: (err) => {
            reject();
            switch (err.error.statusCode) {
              case 404:
                this.toast.presentToast(err.error.message, 2000);
                break;
              default:
                this.toast.presentToast('Errors.Issue-connecting-to-server', 4000);
                break;
            }
          }
        });
    })
  }

  async getAllTabletSettings(): Promise<any[]> {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url: string = `tablet-settings/get-all-settings`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res.items);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    });
  }

  deleteTabletSettings(id: string): Promise<any> {
    this.loadingSubject.next(true);

    const formData = new FormData();
    formData.append('id', id);

    return new Promise(async (resolve, reject) => {
      const url: string = 'tablet-settings/delete-settings';
      this.addSubscription(this.api
        .post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res.items);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    });
  }

}

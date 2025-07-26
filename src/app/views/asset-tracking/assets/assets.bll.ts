import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Asset, AssetType, AssetVM } from './assets.model';

@Injectable()
export class AssetsBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private assetsSubject = new Subject<Asset[]>();
  public assets$ = this.assetsSubject.asObservable();

  assetTypes: AssetType[] = [];

  private assetTypesSubject = new Subject<AssetType[]>();
  public assetTypes$ = this.assetTypesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAssets(): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('assets')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.assetsSubject.next(data);

          this.getAssetTypes();
        },
        error: this.errorFn
      }), 'assetsSub');
  }

  getAssetTypes(): void {
    this.loadingSubject.next(true);
    const queryParams = { isExport: 1 }; // Specify only the required parameter
    const url = this.appendFilters('asset-type?', queryParams);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const assetTypes: AssetType[] = res?.items || [];
          this.assetTypes.push(...assetTypes);
          this.assetTypesSubject.next(this.assetTypes);
        },
        error: this.errorFn
      }), 'assetsSub');
  }

  deleteAsset(a: AssetVM): void {
    this.loadingSubject.next(true);
    const url = 'assets/delete';
    const formData = new FormData();
    formData.append('assetId', a.id);
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }

          const message: any = 'Asset deleted successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.loadAssets();
        },
        error: this.errorFn
      }), 'assetDeleteSub');
  }

}

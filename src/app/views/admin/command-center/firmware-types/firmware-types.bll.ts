import { SelectionChange, SelectionModel } from '@angular/cdk/collections';
import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Client, Firmware, FirmwareType, LoadOptions } from './firmware-types.model';

@Injectable()
export class FirmwareTypesBll extends BaseBll {

  firmwareTypes: FirmwareType[];

  clients: Client[];

  private selection = new SelectionModel<FirmwareType>(false, []);

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private dataSubject = new Subject<LoadOptions>();
  public data$ = this.dataSubject.asObservable();

  private firmwaresSubject = new Subject<Firmware[]>();
  public firmwares$ = this.firmwaresSubject.asObservable();

  get hasSelection(): boolean {
    return this.selection.hasValue();
  }

  get selectionChange(): Subject<SelectionChange<FirmwareType>> {
    return this.selection.changed;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  select(row: FirmwareType): void {
    this.selection.select(row);
  }

  isSelected(row: FirmwareType): boolean {
    return this.selection.isSelected(row);
  }

  selectById(id: string): void {
    if (!id) return;
    const row = this.firmwareTypes.find(x => x.FirmwareTypeId == id);
    if (!row) return;
    this.select(row);
  }

  clearSelection(): void {
    this.selection.clear();
  }

  loadFirmwareTypes(opts: LoadOptions = {}): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-management/get-firmware-types';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => {
        if (opts?.loadFirmwares) {
          this.loadFirmwares();
        }
        this.loadClients();
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: FirmwareType[] = res?.items || [];
          this.firmwareTypes = data;
          this.dataSubject.next(opts);
        }
      }), 'firmwareTypesSub');

  }

  deleteFirmwareType(type: FirmwareType): void {
    this.loadingSubject.next(true);
    const url: string = `firmware-management/delete-firmware-type?firmwareTypeId=${type.FirmwareTypeId}`;
    this.addSubscription(this.api.get(url, true)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res?.statusCode == 200) {
            if (res?.message && res.message != 'Success') {
              this.loadingSubject.next(false);
              this.toast.presentToast(res.message, 2000);
              return;
            }
          }
          this.clearSelection();
          const opts: LoadOptions = { loadFirmwares: true, flow: 'delete' };
          this.loadFirmwareTypes(opts);
        },
        error: this.errorFn
      }), 'firmwareTypeDeleteSub');
  }

  loadFirmwares(): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-management/get-firmwares';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: Firmware[] = res?.items || [];
          this.firmwaresSubject.next(data);
        }
      }), 'firmwaresSub');
  }

  deleteFirmware(firmware: Firmware): void {
    this.loadingSubject.next(true);
    const url: string = `firmware-management/delete-firmware?firmwareId=${firmware.FirmwareId}`;
    this.addSubscription(this.api.get(url, true)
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
          this.loadFirmwares();
        },
        error: this.errorFn
      }), 'firmwareDeleteSub');
  }

  private loadClients(): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-deployment/get-clients';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.clients = res?.items || [];
        }
      }), 'clientsSub');
  }

}

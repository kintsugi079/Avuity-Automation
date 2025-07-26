import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

@Injectable()
export class EditSensorBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  sensorData: any = {};

  startTimeOptions: { key: string, value: string }[] = [];
  endTimeOptions: { key: string, value: string }[] = [];

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private sensor = new Subject<any>();
  public sensor$ = this.sensor.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  getSensor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `sensor?SensorId=${id}&singleData=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.sensorData = res.items;
          this.sensor.next(this.sensorData);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  // Generate time options for both start and end dropdowns
  generateTimeOptions(): void {
    for (let i = 0; i < 24; i++) {
      const startTime = this.formatTime(i, 0);
      const endTime = this.formatTime(i, 59);

      this.startTimeOptions.push({ key: startTime, value: startTime });
      this.endTimeOptions.push({ key: startTime, value: endTime });
    }
  }

  // Format time with leading zero (00:00)
  formatTime(hours: number, minutes: number): string {
    const hrs = hours < 10 ? '0' + hours : hours.toString();
    const mins = minutes < 10 ? '0' + minutes : minutes.toString();
    return `${hrs}:${mins}`;
  }
}

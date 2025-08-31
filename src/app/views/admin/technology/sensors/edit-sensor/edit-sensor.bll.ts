import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

@Injectable()
export class EditSensorBll extends BaseBll {

  allowedLocations: string[] = [];

  notFound: boolean;

  startTimeOptions: { key: string, value: string }[] = [];
  endTimeOptions: { key: string, value: string }[] = [];

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private sensorSubject = new Subject<any>();
  sensor$ = this.sensorSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadSensor(id: string): void {
    delete this.notFound;
    this.loadingSubject.next(true);
    const url: string = `sensor/view?SensorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res?.items || [];
          const data = items[0];
          if (!data?.SensorId) {
            this.notFound = true;
            return;
          }
          this.sensorSubject.next(data);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            case HttpStatusCode.NotFound:
              this.notFound = true;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'loadSensorSub');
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

import { Injectable } from '@angular/core';
import { fromEvent, merge, Observable, Subject, Subscription, timer } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IdleService {

  private idle$!: Observable<any>;

  private timer$!: Subscription;

  private timeOutMilliSeconds!: number;

  private idleSubscription!: Subscription;

  private expired$: Subject<boolean> = new Subject<boolean>();

  constructor() {
    // noop
  }

  public startWatching(timeOutSeconds: number): Observable<any> {
    this.idle$ = merge(
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'click'),
      fromEvent(document, 'mousedown'),
      fromEvent(document, 'keypress'),
      fromEvent(document, 'DOMMouseScroll'),
      fromEvent(document, 'mousewheel'),
      fromEvent(document, 'touchmove'),
      fromEvent(document, 'MSPointerMove'),
      fromEvent(window, 'mousemove'),
      fromEvent(window, 'resize')
    );

    this.timeOutMilliSeconds = timeOutSeconds * 1000;

    this.idleSubscription = this.idle$.subscribe((_res) => {
      localStorage.setItem('lastActiveTabNo', sessionStorage.getItem('currentTabNo'));
      this.resetTimer();
    });

    this.startTimer();

    return this.expired$;
  }

  private startTimer(): void {
    const time = this.timeOutMilliSeconds;
    this.timer$ = timer(time, time).subscribe((_res) => {
      this.expired$.next(true);
    });
  }

  public resetTimer(timeOutSeconds?: number): void {
    this.timer$.unsubscribe();
    if (timeOutSeconds) {
      this.timeOutMilliSeconds = timeOutSeconds * 1000;
    }
    this.startTimer();
  }

  public stopTimer(): void {
    if (this.timer$) {
      this.timer$.unsubscribe();
    }
    if (this.idleSubscription) {
      this.idleSubscription.unsubscribe();
    }
  }

}

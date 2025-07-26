import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable()
export class MapFiltersBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor() {

  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
}

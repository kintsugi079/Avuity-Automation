import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs'

@Injectable({
  providedIn: 'root'
})
export class DetailChangeService {

  followStatusChangedSubject = new ReplaySubject(0);

  constructor() { }

}

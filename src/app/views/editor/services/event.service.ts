import { Injectable } from '@angular/core';
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';
import {
  CdkDragEvent,
  LayoutEvent,
  ModifyEvent,
  SelectionEvent,
  TabEvent
} from '../../../views/editor/models/events';
import { ViewItem } from '../../../views/editor/models/view-groups';

@Injectable()
export class EventService {

  private readonly layoutsSubject = new Subject<LayoutEvent>();
  readonly layouts$ = this.layoutsSubject.asObservable();

  private readonly modifySubject = new ReplaySubject<ModifyEvent>(1);
  readonly modify$ = this.modifySubject.asObservable();

  private readonly selectionSubject = new BehaviorSubject<SelectionEvent>(null);
  readonly selection$ = this.selectionSubject.asObservable();

  private readonly tabSubject = new BehaviorSubject<TabEvent>(null);
  readonly tab$ = this.tabSubject.asObservable();

  private readonly updateFiltersSubject = new Subject<string>(); // key -> filter field key or filter form action key
  readonly updateFilters$ = this.updateFiltersSubject.asObservable();

  private readonly dragSubject = new Subject<CdkDragEvent<ViewItem>>();
  readonly drag$ = this.dragSubject.asObservable();

  constructor() { }

  emitLayouts(event: LayoutEvent): void {
    this.layoutsSubject.next(event);
  }

  emitModified(event: ModifyEvent): void {
    this.modifySubject.next(event);
  }

  emitSelection(event: SelectionEvent): void {
    this.selectionSubject.next(event);
  }

  emitTab(event: TabEvent): void {
    this.tabSubject.next(event);
  }

  emitFiltersUpdated(key: string): void {
    this.updateFiltersSubject.next(key);
  }

  emitDragging(event: CdkDragEvent<ViewItem>): void {
    this.dragSubject.next(event);
  }

}

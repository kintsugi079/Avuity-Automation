import { Injectable, Injector } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Subject, finalize, take } from 'rxjs';
import { BaseService } from '../../../commons/base.service';
import { IEditor } from '../../../commons/page';
import { SessionService } from '../../../services/session/session.service';
import { UndoService } from '../../../services/undo/undo.service';
import { saveJson } from '../../../utils/download';
import { copy, jsonStringify } from '../../../utils/json';
import { isUndefined, toBoolean } from '../../../utils/utils';
import { createView } from '../../dashboard/dynamic/models/factory';
import { ILayout as Layout } from '../../dashboard/dynamic/models/layout';
import { View, ViewParent } from '../../dashboard/dynamic/models/views/view';
import { PanelExpansion } from '../models/editor';
import { CdkDragEvent, LayoutEvent, ModifyEvent, SelectionEvent, TabEvent } from '../models/events';
import { IKeyHandler, KeyHandler } from '../models/key-handler';
import { ViewGroup, ViewGroups, ViewItem } from '../models/view-groups';
import { dropListConnectedTo, filterDropListConnectedTo } from '../utils/dnd-util';
import { EventService } from './event.service';

@Injectable()
export class EditorService extends BaseService {

  readonly minLength: number = 3;

  readonly maxLength: number = 45;

  panelExpansion: PanelExpansion;

  layouts: Layout[] = [];

  layout: Layout;

  selection: View; // current view selection

  dirty: boolean; // coming from Undoer interface

  filterDropIndicator: boolean; // DND: filter field drop zone indicator

  viewGroups: ViewGroup[] = [];

  private _filtersGroup: ViewGroup;

  private orgConfig: View; // backup configuration

  private keyHandler: IKeyHandler;

  private scrollTimeout: any;

  private user: any;

  get accInfo(): string {
    const { user } = this;
    return user ? `${user.firstName} ${user.lastName}\n${user.email}` : '';
  }

  get layoutId(): string | undefined {
    return this.layout?.id;
  }

  get hasLayout(): boolean {
    return !!this.layoutId;
  }

  get config(): View | undefined {
    return this.layout?.data;
  }

  get canUndo(): boolean {
    return this.undoer.canUndo;
  }

  get canRedo(): boolean {
    return this.undoer.canRedo;
  }

  get dropList(): string[] {
    return dropListConnectedTo(this.config);
  }

  get filterDropList(): string[] {
    return filterDropListConnectedTo(this.config);
  }

  get filtersGroup(): ViewGroup | null {
    if (this._filtersGroup == null) {
      this._filtersGroup = this.getViewGroup('filters');
    }
    return this._filtersGroup;
  }

  private readonly loadingSubject = new Subject<boolean>();
  readonly isLoading$ = this.loadingSubject.asObservable();

  constructor(
    injector: Injector,
    public event: EventService,
    private undoer: UndoService,
    private session: SessionService
  ) {
    super(injector);
  }

  initialize(page: IEditor): void {

    this.keyHandler = new KeyHandler(page);

    this.storage.getUser().then(user => this.user = user);

    this.addSubscription(this.event.selection$.subscribe((event: SelectionEvent) => {
      const data = event?.data;
      if (!data) {
        return;
      }

      if (this.scrollTimeout) {
        clearTimeout(this.scrollTimeout);
      }

      const view = data as View;
      if (this.selection) {
        delete this.selection.highlight;
      }
      view.highlight = true;
      this.selection = view;

      if (event.scroll) {

        const id = view?.id;

        if (id == this.config?.id) {
          // For root view don't scroll
          return;
        }

        const scroll = () => {
          const el = id && document.getElementById(id);
          el && el.scrollIntoView({ behavior: 'smooth' });
        };

        this.scrollTimeout = setTimeout(() => {
          if (this.isDestroyed) {
            return;
          }
          clearTimeout(this.scrollTimeout);
          scroll();
        }, 0);
      }
    }));

    this.addSubscription(this.event.modify$.subscribe(status => {
      this.dirty = status?.modified;
    }));

    this.viewGroups = ViewGroups.filter(x => !x.hidden).map((x: any) => new ViewGroup(x));
  }

  protected onDestroy(): void {
    if (this.keyHandler) {
      this.keyHandler.destroy();
    }
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    super.onDestroy();
  }

  storeDockSize(value: string): void {
    this.storage.setDockSide(value);
  }

  getDockSide(): Promise<string> {
    return this.storage.getDockSide();
  }

  onConfig(layout: Layout): void {
    this.layout = layout;
    this.resetSelection();
    this.updateBackup(this.config);
    this.resetModifySubject();
    this.initUndoService();
  }

  private updateBackup(response: any): any {
    const conf = copy(response); // Deep copy
    this.orgConfig = conf;
  }

  private updateLayout(source: any): void {
    if (!(source instanceof View)) {
      // most unlikely case
      source = createView(source);
    }
    this.layout.data = source; // source must be View instance
  }

  private initUndoService(): void {
    this.undoer.initialize(this.config);
  }

  private resetSelection(): void {
    const event = { data: this.config, renew: true };
    this.emitSelection(event);
  }

  private resetModifySubject(): void {
    const status: ModifyEvent = { modified: false, renewed: true };
    this.event.emitModified(status);
  }

  private emitModified(modified: boolean = true, renewed?: boolean): void {
    this.event.emitModified({ modified, renewed });
  }

  private pushHistory(): void {
    this.undoer.add(this.config);
  }

  private resizeCharts(): void {
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(to);
      const event = new Event('resize');
      window.dispatchEvent(event);
    });
  }

  update(data?: SelectionEvent | View): void {
    if (data) {
      this.emitSelection(data);
    }
    this.resizeCharts();
    this.emitModified();
    this.pushHistory();
  }

  emitSelection(data: SelectionEvent | View): void {
    const event = data instanceof View ? { data } : data;
    if (isUndefined(event.scroll)) {
      event.scroll = true;
    }
    this.event.emitSelection(event);
  }

  emitTab(event: TabEvent): void {
    this.event.emitTab(event);
  }

  emitFiltersUpdated(key: string): void {
    this.event.emitFiltersUpdated(key);
  }

  emitDragging(event: CdkDragEvent<ViewItem>): void {
    this.event.emitDragging(event);
  }

  deleteSelection(): void {
    const parent = getParent(this.config, this.selection);
    if (!parent) {
      return;
    }
    parent.children.remove(this.selection);
    this.update(this.config);
  }

  undo(): void {
    if (!this.canUndo) {
      return;
    }
    const item = this.undoer.undo();
    this.updateLayout(item);
    this.resetSelection();
    this.emitModified(true, true);
  }

  redo(): void {
    if (!this.canRedo) {
      return;
    }
    const item = this.undoer.redo();
    this.updateLayout(item);
    this.resetSelection();
    this.emitModified(true, true);
  }

  save(): void {
    this.saveLayout(this.layout, () => {
      this.updateBackup(this.config);
      this.resetModifySubject();
      this.initUndoService();
    });
  }

  discard(): void {
    const view = createView(this.orgConfig);
    this.updateLayout(view);
    this.resetSelection();
    this.resetModifySubject();
    this.initUndoService();
  }

  getLayout(size: number): Layout | null {
    const index = this.getStepIndex(size);
    return index != -1 ? this.layouts[index] : null;
  }

  stepBy(size: number, control: FormControl): void {
    const layout = this.getLayout(size);
    layout && control.setValue(layout.id);
  }

  canGo(size: number): boolean {
    const newIndex = this.getStepIndex(size);
    return newIndex > -1 && newIndex < this.layouts.length;
  }

  getStepIndex(size: number): number {
    const id = this.layoutId;
    const index = id ? this.layouts.findIndex(x => x.id == id) : -1;
    return index != -1 ? index + size : index;
  }

  findLayout(event: LayoutEvent): Layout | null {
    const layouts = event.layouts;
    if (!layouts?.length) {
      return null;
    }
    let layout: Layout;
    const name = event.layout;
    if (name) {
      layout = layouts.find(x => x.name == name);
    } else {
      const id = this.route.snapshot.queryParamMap.get('layout');
      layout = id && layouts.find(x => x.id == id);
    }
    if (!layout) {
      layout = layouts.find(x => x.isDefault) || layouts[0];
    }
    return layout;
  }

  loadLayouts(layout?: string): void {
    this.loadingSubject.next(true);
    const url: string = 'dashboard-config';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.layouts = items.map(x => {
            return {
              id: x.DashboardConfigId,
              name: x.Name,
              isDefault: toBoolean(x.isDefault)
            }
          }).sort((a, b) => (a.name || '').localeCompare(b.name));
          const event = { layout, layouts: this.layouts }
          this.event.emitLayouts(event);
        },
        error: this.errorFn
      }), 'layoutsSub');
  }

  saveLayout(layout: Layout, onComplete?: () => void): void {
    this.loadingSubject.next(true);
    const id = layout.id;
    const name = layout.name;
    const data = layout.data;
    const dataStr = data ? jsonStringify(data) : '';
    const fromData = new FormData();

    const creationFlow: boolean = !id;
    let url: string;
    if (creationFlow) {
      url = 'dashboard-config/create';
    } else {
      fromData.append('DashboardConfigId', id);
      url = 'dashboard-config/update';
    }
    fromData.append('Name', name);
    fromData.append('Data', dataStr);

    this.addSubscription(this.api
      .post(url, fromData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          const message: string = creationFlow
            ? `Layout '${name}' created successfully`
            : 'Layout updated successfully';
          this.showMessage(message);
          if (onComplete) {
            onComplete();
          }
          if (creationFlow) {
            this.loadLayouts(name);
          }
        },
        error: this.errorFn
      }), 'saveLayoutSub');
  }

  renameLayout(name: string, onComplete?: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'dashboard-config/update';
    const fromData = new FormData();
    fromData.append('DashboardConfigId', this.layoutId);
    fromData.append('Name', name);
    this.addSubscription(this.api
      .post(url, fromData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.layout.name = name;
          const message: string = 'Layout renamed successfully';
          this.showMessage(message);
          if (onComplete) {
            onComplete();
          }
          this.loadLayouts(name);
        },
        error: this.errorFn
      }), 'renameLayoutSub');
  }

  deleteLayout(onComplete?: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'dashboard-config/delete';
    const fromData = new FormData();
    fromData.append('DashboardConfigId', this.layoutId);
    this.addSubscription(this.api
      .post(url, fromData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          const message: string = 'Layout deleted successfully';
          this.showMessage(message);
          this.discard();
          if (onComplete) {
            onComplete();
          }
          const next: Layout | null = this.getLayout(1);
          this.loadLayouts(next?.name);
        },
        error: this.errorFn
      }), 'deleteLayoutSub');
  }

  markAsDefault(): void {
    this.loadingSubject.next(true);
    const url: string = 'dashboard-config/mark-default';
    const fromData = new FormData();
    fromData.append('DashboardConfigId', this.layoutId);
    fromData.append('isDefault', '1');
    this.addSubscription(this.api
      .post(url, fromData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.clearDefault();
          this.layout.isDefault = true;
          const message: string = 'Layout marked as default successfully';
          this.showMessage(message);
        },
        error: this.errorFn
      }), 'markAsDefaultSub');
  }

  private clearDefault(): void {
    if (this.layouts?.length) {
      this.layouts.forEach(x => delete x.isDefault);
    }
  }

  download(): void {
    this.loadingSubject.next(true);
    const url: string = `dashboard-config?DashboardConfigId=${this.layoutId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items: any[] = res?.items || [];
            if (!items?.length) {
              this.showMessage('Layout not found', 'error');
              return;
            }
            const layout = items[0];
            saveJson(layout, layout.Name);
          }
        })
    );
  }

  upload(result: any): void {
    const layout: Layout = result.layout;
    layout.name = result.name;
    this.saveLayout(layout, () => {
      this.showMessage('Layout uploaded successfully');
    });
  }

  logout(): void {
    this.session.close();
  }

  getViewGroup(name: string): ViewGroup | null {
    return this.viewGroups.find(x => x.name == name);
  }

  updateFiltersGroup(
    group: ViewGroup,
    allowedFilters: string[],
    addRibbon: boolean = true
  ): void {
    const items = group.items;
    if (!allowedFilters?.length) {
      return;
    }
    const length = items.length;
    for (let i = 0; i < length; i++) {
      const item = items[i];
      item.disabled = !allowedFilters.includes(item.value);
      if (!addRibbon || !item.disabled) {
        continue;
      }
      const ribbon = item.ribbon;
      if (ribbon) {
        ribbon.right = 'NA';
      } else {
        item.ribbon = { right: 'NA' };
      }
    }
  }

}



function getParent(config: View, node: View): ViewParent | null {
  if (config instanceof ViewParent) {
    const children = config.children;
    const length = children?.length;
    if (!length) {
      return null;
    }
    if (children.includes(node)) {
      return config;
    }
    for (let i = 0; i < length; i++) {
      const child = children[i];
      return getParent(child, node);
    }
  }
  return null;
}

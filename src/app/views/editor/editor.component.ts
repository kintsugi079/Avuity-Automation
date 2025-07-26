import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { NavController } from '@ionic/angular';
import { AngularResizeElementDirection as ResizeDirection } from 'angular-resize-element';
import { fromEvent, take } from 'rxjs';
import { Arrow, Bracket } from '../../commons/keys';
import { IEditor } from '../../commons/page';
import { RoutePage } from '../../commons/route.page';
import { IconService } from '../../services/icon/icon.service';
import { UndoService } from '../../services/undo/undo.service';
import { baseUrl, mailto } from '../../utils/utils';
import { DeleteConfirmationComponent } from '../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { ITour } from '../../views/shared/tour/tour.component';
import { ILayout as Layout } from '../dashboard/dynamic/models/layout';
import { Orientation } from '../dashboard/dynamic/models/orientation';
import { View, ViewParent } from '../dashboard/dynamic/models/views/view';
import { Widget } from '../dashboard/dynamic/models/widgets/widget';
import { CreateComponent } from './dialogs/create/create.component';
import { HotkeysComponent } from './dialogs/hotkeys/hotkeys.component';
import { RenameComponent } from './dialogs/rename/rename.component';
import { UploadComponent } from './dialogs/upload/upload.component';
import { DockSide, ViewPart, ViewTab } from './models/editor';
import { CdkDragEvent, LayoutEvent, SelectionEvent, TabEvent } from './models/events';
import { ViewItem } from './models/view-groups';
import { Direction } from './panels/explorer/explorer.model';
import { EditorService } from './services/editor.service';
import { EventService } from './services/event.service';
import { TourComponent } from './tour/tour.component';
import { ignoreDrop, isNest, isSameContainer } from './utils/dnd-util';

const DEFAULT_PANEL_WIDTH: number = 330;
const FOLDED_PANEL_WIDTH: number = 21; // 18px folded panel width + 3px resize line width
const DEFAULT_WIDTH: number = 1024;
const DEFAULT_HEIGHT: number = 768;
const MIN_WIDTH: number = 410;
const MIN_HEIGHT: number = 630;

@Component({
  standalone:false,
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss'],
  providers: [
    IconService,
    UndoService,
    EventService,
    EditorService
  ]
})
export class EditorComponent extends RoutePage implements OnInit, AfterViewInit, IEditor {

  @ViewChild(TourComponent) private tour!: ITour;

  Tab = ViewTab;

  View = ViewPart;

  ResizeDirection = ResizeDirection;

  Direction = Direction;

  DockSide = DockSide;

  panelWidth: number = DEFAULT_PANEL_WIDTH;

  containerWidth: number = DEFAULT_WIDTH;

  containerHeight: number = DEFAULT_HEIGHT;

  collapseSidePanel: boolean;

  layoutControl = new FormControl();

  tab = ViewTab.Explorer;

  dockSide: DockSide;

  dropIndicator: boolean; // DND: widget & layout drop zone indicator

  private isLoading: boolean;

  private draggingResizer: boolean;

  get dirty(): boolean {
    return this.editor.dirty;
  }

  get pageTitle(): string {
    return 'Editor';
  }

  get accInfo(): string {
    return this.editor.accInfo;
  }

  get layout(): Layout | undefined {
    return this.editor.layout;
  }

  get layouts(): Layout[] {
    return this.editor.layouts;
  }

  get config(): View | undefined {
    return this.editor.config;
  }

  get selection(): View {
    return this.editor.selection;
  }

  get isDefault(): boolean {
    return this.layout?.isDefault;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canAction(): boolean {
    return !this.isOperationRunning && this.editor.hasLayout;
  }

  get canRename(): boolean {
    return this.canAction;
  }

  get canDelete(): boolean {
    return this.canAction && !this.isDefault;
  }

  get canClone(): boolean {
    return this.canAction;
  }

  get canSave(): boolean {
    return this.dirty && this.canAction;
  }

  get canDeactivate(): boolean {
    return !this.dirty;
  }

  get canUndo(): boolean {
    return this.canAction && this.editor.canUndo;
  }

  get canRedo(): boolean {
    return this.canAction && this.editor.canRedo;
  }

  get hasNext(): boolean {
    return this.canAction && this.editor.canGo(1);
  }

  get hasPrevious(): boolean {
    return this.canAction && this.editor.canGo(-1);
  }

  get canDeleteSelection(): boolean {
    return this.selection && (this.selection.id != this.config?.id);
  }

  get canAddChild(): boolean {
    return this.config instanceof ViewParent;
  }

  constructor(
    private dialog: MatDialog,
    private icon: IconService,
    private nav: NavController,
    private editor: EditorService
  ) {
    super();
    this.icon.addEditorIcons();
  }

  ngOnInit(): void {
    this.setPageTitle(this.pageTitle);

    this.addSubscription(this.editor.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.editor.event.layouts$.subscribe((event: LayoutEvent) => {
      const layout = this.editor.findLayout(event);
      layout && this.layoutControl.setValue(layout.id);
    }));
    this.addSubscription(this.editor.event.tab$.subscribe((event: TabEvent) => {
      if (!event) {
        return;
      }
      this.onTab(event.tab as ViewTab);
    }));
    this.editor.initialize(this);
    this.editor.loadLayouts();
  }

  ngAfterViewInit(): void {
    this.editor.getDockSide().then((value: DockSide) => {
      value = value || DockSide.Right;
      this.onDock(value, !value);
    });
  }

  private addMouseListeners(): void {
    const resizeElements = document.querySelectorAll('.resize');
    for (let i = 0; i < resizeElements.length; i++) {
      const el = resizeElements[i];
      this.addSubscription(fromEvent(el, 'mousedown').subscribe(() => this.draggingResizer = false));
      this.addSubscription(fromEvent(el, 'mousemove').subscribe(() => this.draggingResizer = true));
    }
  }

  isSelected(tab: ViewTab): boolean {
    return this.tab == tab;
  }

  onDock(side: DockSide = DockSide.Right, store: boolean = true): void {
    this.dockSide = side;
    if (store) {
      this.editor.storeDockSize(side);
    }
    this.addMouseListeners();
  }

  onTab(tab: ViewTab): void {
    this.tab = tab;
    if (this.collapseSidePanel) {
      this.togglePanel();
    }
  }

  togglePanel(event?: any): void {
    this.stopEvent(event);
    if (this.draggingResizer && event) {
      return;
    }
    const panel = document.querySelector('.side-panel');
    panel.classList.add('panel-animation');
    const collapsePanel = this.collapseSidePanel;
    const viewWidth = collapsePanel ? DEFAULT_PANEL_WIDTH : FOLDED_PANEL_WIDTH;
    this.panelWidth = viewWidth;
    const resizeButton = document.querySelector('.panel-resize');
    collapsePanel ? resizeButton.classList.add('hidden') : resizeButton.classList.remove('hidden');
    if (collapsePanel) {
      this.collapseSidePanel = false;
    }
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(to);
      if (!collapsePanel) {
        this.collapseSidePanel = true;
      }
      panel.classList.remove('panel-animation');
    }, 250);
  }

  onResize(event: any, view: ViewPart): void {
    const width = event.currentWidthValue;
    const height = event.currentHeightValue;
    switch (view) {
      case ViewPart.Layout:
        if (width < MIN_WIDTH || height < MIN_HEIGHT) {
          return;
        }
        break;
      case ViewPart.Panel:
        if (width >= (FOLDED_PANEL_WIDTH - 3)) {    // 3px for resize line
          this.panelWidth = width;
          this.collapseSidePanel = this.panelWidth <= FOLDED_PANEL_WIDTH;
          const button = document.querySelector('.panel-resize');
          this.collapseSidePanel ? button.classList.remove('hidden') : button.classList.add('hidden');
        }
        break;
      default:
        break;
    }
  }

  onLoad(value: boolean): void {
    this.isLoading = value;
  }

  onConfig(layout: Layout): void {
    this.editor.onConfig(layout);
  }

  onDrag(event: CdkDragEvent<ViewItem>): void {
    const dragging = event.dragging;
    const isNested = isNest(this.config);
    const item = event.source.data;
    const isFilter = item.type == 'filter';
    this.dropIndicator = dragging && !isNested && !isFilter;
    this.editor.filterDropIndicator = dragging && isFilter;
    if (dragging) {
      const message =
        isFilter ? 'Drop into a drop zone under widget'
          : isNested ? 'Drop into a leaf (top) level layout'
            : 'Drop anywhere into drop container';
      this.editor.showMessage(message);
    }
  }

  onDrop(event: CdkDragDrop<View, View, any>): void {

    const container = event.container.data;

    if (!(container instanceof ViewParent)) {
      return;
    }

    let movingItem = event.item.data;
    const previousIndex = event.previousIndex;
    const currentIndex = event.currentIndex;
    const array = container.children;

    if (movingItem instanceof ViewItem) {
      const type = movingItem.value;
      const orientation = movingItem.orientation;
      const view = this.config.create<View>({ type });

      if (view instanceof ViewParent) {
        view.orientation = orientation;
        view.gap = '16px';
        view.minWidth = '60px';
        view.minHeight = '150px';
      } else {
        if (!container.minHeight) {
          delete container.minHeight;
        }
        if (!container.minWidth) {
          delete container.minWidth;
        }
        if (view instanceof Widget) {
          view['title'] = movingItem.name;
        }
      }
      movingItem = view;
      array.splice(currentIndex, 0, view);
    } else {
      if (ignoreDrop(event)) {
        return;
      }
      if (isSameContainer(event)) {
        moveItemInArray(array, previousIndex, currentIndex);
      } else {
        const currentArray = (event.previousContainer.data as ViewParent).children;
        transferArrayItem(currentArray, array, previousIndex, currentIndex);
      }
    }
    this.update(movingItem);
  }

  onLayoutChange(id: string): void {
    this.nav.navigateForward(`editor?layout=${id}`).then(value => {
      if (!value && this.dirty) {
        const id = this.layout?.id;
        id && this.layoutControl.setValue(id, { emitEvent: false });
      }
    });
  }

  private update(selection: SelectionEvent | View): void {
    this.editor.update(selection);
  }

  home(): void {
    this.nav.navigateRoot('home');
  }

  undo(): void {
    this.editor.undo();
  }

  redo(): void {
    this.editor.redo();
  }

  rename(): void {
    const id = 'rename-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data = { name: this.layout.name, editor: this.editor };
    this.dialog.open(RenameComponent, {
      id,
      data,
      width: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  discard(): void {
    if (!this.canSave) {
      return;
    }
    const id = 'discard-changes-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Discard changes confirmation',
      question: 'Are you sure you would like to discard the changes?',
      message: 'Once changes is discarded, it can not be restored.',
      positiveButtonText: 'Yes, discard',
      negativeButtonText: 'No'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, { id, data });
    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.discardChanges();
      });
  }

  save(): void {
    this.editor.save();
  }

  // ChangeGuard
  saveChanges(): void {
    this.save();
  }

  // ChangeGuard
  discardChanges(): void {
    this.editor.discard();
  }

  preview(mode: number): void {
    const route = `dashboard?layout=${this.layout.id}`;
    const url = `${baseUrl}/${route}`;
    switch (mode) {
      case 1:
        openURL(url); // opens in a new tab
        break;
      case 2:
        openURL(url, true); // opens in a new window
        break;
      case 3:
        this.nav.navigateRoot(route); // navigate to dashboard
        break;
      default:
        break;
    }
  }

  create(): void {
    const id = 'create-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data = { editor: this.editor };
    this.dialog.open(CreateComponent, {
      id,
      data,
      width: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  delete(): void {
    const id = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Layout',
      question: `Are you sure you want to delete this layout <strong>${this.layout.name}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id,
      data,
      width: '520px'
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.editor.deleteLayout();
      });
  }

  markAsDefault(): void {
    if (this.isDefault) {
      return;
    }
    this.editor.markAsDefault();
  }

  clone(): void {
    const id = 'create-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data = { editor: this.editor, clone: true };
    this.dialog.open(CreateComponent, {
      id,
      data,
      width: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  next(): void {
    this.editor.stepBy(1, this.layoutControl);
  }

  previous(): void {
    this.editor.stepBy(-1, this.layoutControl);
  }

  addLayout(direction: Direction): void {
    if (!this.canAddChild) {
      return;
    }
    const node = this.config as ViewParent;
    const orientation = node.orientation ? Orientation.Horizontal : Orientation.Vertical;
    const source: any = {
      type: 'linear-layout',
      minWidth: '60px',
      minHeight: '150px',
      orientation,
      gap: '16px'
    };
    const end = direction == Direction.End || direction == Direction.Down;
    const child = node.create<View>(source);
    if (end) {
      node.children.push(child);
    } else {
      node.children.unshift(child);
    }
    this.update(child);
  }

  startTour(): void {
    this.tour.start();
  }

  showHotkeys(): void {
    this.dialog.open(HotkeysComponent);
  }

  download(): void {
    this.editor.download();
  }

  upload(): void {
    const id = 'upload-dialog';
    let dialogRef = this.dialog.getDialogById(id);
    if (dialogRef) {
      return;
    }
    const data = { editor: this.editor };
    dialogRef = this.dialog.open(UploadComponent, {
      id,
      data,
      width: '550px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialogRef.afterClosed().pipe(take(1)).subscribe((result: any) => {
      if (!result?.name || !result?.layout) {
        return;
      }
      this.editor.upload(result);
    });
  }

  deleteSelection(): void {
    if (!this.canDeleteSelection) {
      return;
    }
    this.editor.deleteSelection();
  }

  onKeyDown(event: KeyboardEvent): void {

    const key = event.key;
    const alt = event.altKey;
    const ctrl = event.ctrlKey;
    const shift = event.shiftKey;

    if (key == '?') {
      event.preventDefault();
      this.showHotkeys();
      return;
    }

    if (ctrl && alt && (key == 't' || key == 'T')) {
      event.preventDefault();
      this.startTour();
      return;
    }

    if (ctrl && alt && (key == 'n' || key == 'N')) {
      event.preventDefault();
      this.create();
      return;
    }

    if (alt && shift && key == 'M') {
      event.preventDefault();
      this.markAsDefault();
      return;
    }

    if (ctrl && (key == 'j' || key == 'J')) {
      event.preventDefault();
      this.download();
      return;
    }

    if (ctrl && (key == 'u' || key == 'U')) {
      event.preventDefault();
      this.upload();
      return;
    }

    if (alt && (key == 'p' || key == 'P')) {
      event.preventDefault();
      this.preview(1);
      return;
    }

    if (alt && (key == 't' || key == 'T')) {
      event.preventDefault();
      this.preview(2);
      return;
    }

    if (alt && (key == 'n' || key == 'N')) {
      event.preventDefault();
      this.preview(3);
      return;
    }

    if (ctrl && alt && key === Arrow.Down) {
      event.preventDefault();
      this.addLayout(Direction.Down);
      return;
    }

    if (ctrl && alt && key === Arrow.Up) {
      event.preventDefault();
      this.addLayout(Direction.Up);
      return;
    }

    if (ctrl && (key === Arrow.Down || key === Arrow.Right)) {
      event.preventDefault();
      this.next();
      return;
    }

    if (ctrl && (key === Arrow.Up || key === Arrow.Left)) {
      event.preventDefault();
      this.previous();
      return;
    }

    if (ctrl && (key === Bracket.SquareLeft || key === Bracket.SquareRight)) {
      this.draggingResizer = false;
      this.togglePanel();
    }
  }

  openProfile(): void {
    this.nav.navigateForward('profile');
  }

  logout(): void {
    this.editor.logout();
  }

  async support(): Promise<void> {
    const url = await this.editor.storage.getSupportLink();
    if (!url) {
      const email = await this.editor.storage.getSupportEmail();
      mailto(email);
      return;
    }
    openURL(url);
  }

}


function openURL(url: string, inWindow?: boolean): void {
  const to = setTimeout(() => {
    clearTimeout(to);
    try {
      if (inWindow) {
        // Open in center of the screen
        const width = 820;
        const height = 615;
        const left = (screen.width - width) / 2;
        const top = (screen.height - height) / 4;
        const strWindowFeatures = 'location=yes,width=' + width + ',height=' + height
          + ',top=' + top + ',left=' + left + ',scrollbars=yes,status=yes';
        window.open(url, '_blank', strWindowFeatures);
      } else {
        window.open(url);
      }
    } catch (error: any) {
      console.warn(error.message);
    }
  });
}

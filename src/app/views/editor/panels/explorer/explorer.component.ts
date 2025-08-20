import { SelectionModel } from '@angular/cdk/collections';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { Base } from '../../../../commons/base';
import { Position } from '../../../../commons/position';
import { ClipboardService } from '../../../../services/clipboard/clipboard.service';
import { jsonParse, jsonStringify } from '../../../../utils/json';
import { Orientation } from '../../../../views/dashboard/dynamic/models/orientation';
import { ViewType } from '../../../../views/dashboard/dynamic/models/view-type';
import { View, ViewParent } from '../../../../views/dashboard/dynamic/models/views/view';
import { ViewTab } from '../../models/editor';
import { ModifyEvent, SelectionEvent } from '../../models/events';
import { IKeyHandler } from '../../models/key-handler';
import { ViewGroup, ViewItem } from '../../models/view-groups';
import { EditorService } from '../../services/editor.service';
import { hasChild, ignoreDrop } from '../../utils/dnd-util';
import { Direction, FlatNode, IExplorer, KeyHandler, TreeControl } from './explorer.model';

@Component({
  standalone: false,
  selector: 'explorer',
  templateUrl: './explorer.component.html',
  styleUrls: ['./explorer.component.scss'],
  providers: [ClipboardService],
  host: {
    'class': 'flex flex-col w-full rounded-md bg-white shadow-md px-2 py-1'
  }
})
export class ExplorerComponent extends Base implements OnInit, OnChanges, IExplorer {

  @ViewChild(MatMenuTrigger, { static: true }) contextMenu!: MatMenuTrigger;

  @Input() width: number;

  @Input() config: View; // root view

  Direction = Direction;

  contextMenuPosition: Position = { x: '0px', y: '0px' };

  hasChild = (_: number, node: FlatNode) => node.expandable;

  private widgetsGroup: ViewGroup;

  private selectionTimeout: any;

  private selectedNode: FlatNode | null;

  private nodeCut: FlatNode | null;

  private readonly keyHandler: IKeyHandler;

  // expansion model tracks expansion state
  private expansionModel = new SelectionModel<string>(true /* multiple */);

  private dragging: boolean; // DND

  private expandTimeout: any; // DND

  private validateDrop: boolean; // DND

  /**
   * Transformer to convert nested node to flat node.
   */
  private transformer = (node: View, level: number) => {
    return {
      expandable: (node as ViewParent).children?.length > 0,
      id: node.id,
      name: node.orientation ? `${node.type} - ${node.orientation}` : node.type,
      level: level,
      data: node
    };
  };

  private treeFlattener = new MatTreeFlattener<View, FlatNode>(
    this.transformer,
    node => node.level,
    node => node.expandable,
    (node: ViewParent): View[] => node.children
  );

  treeControl = new TreeControl(
    node => node.level,
    node => node.expandable
  );

  dataSource = new MatTreeFlatDataSource<View, FlatNode>(
    this.treeControl,
    this.treeFlattener
  );

  get expandedNodes(): string[] {
    return this.expansionModel.selected;
  }

  get dataNodes(): FlatNode[] {
    return this.treeControl.dataNodes;
  }

  get menuNode(): FlatNode | null {
    return this.contextMenu?.menuData;
  }

  get selection(): FlatNode | null {
    return this.menuNode || this.selectedNode;
  }

  get selectionData(): View | null {
    return this.selection?.data;
  }

  get canAddChild(): boolean {
    return this.selectionData instanceof ViewParent;
  }

  get isLinearLayout(): boolean {
    return this.selectionData?.type == ViewType.LinearLayout;
  }

  get canSplit(): boolean {
    return this.isLinearLayout && !hasChild(this.selectionData);
  }

  get vertical(): boolean {
    return this.selectionData?.orientation === Orientation.Vertical;
  }

  get copiedNode(): string | null {
    return this.clipboard.getContent();
  }

  get allowEdit(): boolean {
    return !this.isRoot(this.selection);
  }

  get allowCut(): boolean {
    return this.allowEdit;
  }

  get allowCopy(): boolean {
    return true;
  }

  get allowClone(): boolean {
    return this.allowEdit;
  }

  get allowPaste(): boolean {
    return this.canAddChild;
  }

  get canPaste(): boolean {
    if (!this.selection || !this.copiedNode) {
      return false;
    }
    return this.allowPaste;
  }

  get canMove(): boolean {
    const node = this.selection;
    if (this.isRoot(node)) {
      return false;
    }
    const parent = node?.parent;
    if (!parent) {
      return false;
    }
    const children = (parent.data as ViewParent).children;
    return children.length > 1;
  }

  get canMoveUp(): boolean {
    const node = this.selection;
    const parent = node?.parent;
    if (!parent) {
      return false;
    }
    const children = (parent.data as ViewParent).children;
    const index = children.indexOf(node.data);
    return index > 0;
  }

  get canMoveDown(): boolean {
    const node = this.selection;
    const parent = node?.parent;
    if (!parent) {
      return false;
    }
    const children = (parent.data as ViewParent).children;
    const index = children.indexOf(node.data);
    return index < children.length - 1;
  }

  get widgetItems(): ViewItem[] {
    return this.widgetsGroup?.items || [];
  }

  constructor(
    private editor: EditorService,
    private clipboard: ClipboardService
  ) {
    super();
    this.keyHandler = new KeyHandler(this);
  }

  ngOnInit(): void {
    this.addSubscription(this.editor.event.modify$.subscribe((event: ModifyEvent) => {
      if (event.modified && !event.renewed) {
        this.updateNodes();
      }
    }));
    this.addSubscription(this.editor.event.selection$.subscribe((event: SelectionEvent) => {
      this.updateSelection(event);
    }));
    this.widgetsGroup = this.editor.getViewGroup('widgets');
  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.config?.currentValue;
    const previousValue = changes.config?.previousValue;
    if (currentValue != previousValue) {
      this.updateNodes();
    }
  }

  protected onDestroy(): void {
    if (this.keyHandler) {
      this.keyHandler.destroy();
    }
    if (this.expandTimeout) {
      clearTimeout(this.expandTimeout);
    }
    if (this.selectionTimeout) {
      clearTimeout(this.selectionTimeout);
    }
    super.onDestroy();
  }

  private updateNodes(): void {

    if (this.isDestroyed) {
      return;
    }

    this.dataSource.data = [this.config];

    const nodes = this.expandedNodes;
    if (nodes.includes(this.config.id)) {
      nodes.forEach(id => {
        const node = this.dataNodes.find(n => n.id === id);
        this.treeControl.expand(node);
      });
    } else {
      if (this.expansionModel.hasValue()) {
        this.expansionModel.clear();
      }
      this.dataNodes.forEach(n => {
        if (n.expandable) {
          this.expansionModel.toggle(n.id);
        }
      });
      this.treeControl.expandAll();
    }
  }

  private updateSelection(event: SelectionEvent): void {

    if (this.isDestroyed || !event) {
      return;
    }

    const view = event.data as View;
    if (!view) {
      return;
    }

    if (this.selectionTimeout) {
      clearTimeout(this.selectionTimeout);
    }

    const update = () => {
      const node = this.treeControl.getNode(view);
      this.selectedNode = node;
      if (node) {
        node.parent = this.getParentNode(node);
      }
    };

    if (event.renew) {
      this.selectionTimeout = setTimeout(() => {
        clearTimeout(this.selectionTimeout);
        if (this.isDestroyed) {
          return;
        }
        update();
      }, 150);
    } else {
      update();
    }
  }

  private update(view?: View): void {
    this.editor.update(view);
  }

  isExpanded(node: FlatNode): boolean {
    return this.treeControl.isExpanded(node);
  }

  isSelected(node: FlatNode): boolean {
    return this.selectedNode && (this.selectedNode.id == node.id);
  }

  select(node: FlatNode | View): void {
    const view = node instanceof View ? node : node.data;
    this.editor.emitSelection(view);
  }

  openContextMenu(event: MouseEvent, node: FlatNode): void {
    this.stopEvent(event);
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    node.parent = this.getParentNode(node);
    this.contextMenu.menuData = node;
    this.contextMenu.openMenu();
  }

  onContextMenuClose(): void {
    this.contextMenu.menuData = undefined;
  }

  private closeMenu(): void {
    if (this.contextMenu.menuOpen) {
      this.contextMenu.closeMenu();
    }
  }

  editNode(node: FlatNode): void {
    this.select(node);
    this.editor.emitTab({ tab: ViewTab.Properties });
  }

  showMenu(node: FlatNode): boolean {
    return node.hovering && !node.disabled;
  }

  isRoot(node: FlatNode | View): boolean {
    return node && (node.id == this.config?.id);
  }

  canDelete(node: FlatNode): boolean {
    return !this.isRoot(node);
  }

  deleteNode(node: FlatNode, update: boolean = true): void {
    const parent = this.getParentNode(node);
    if (parent?.data instanceof ViewParent) {
      parent.data.children.remove(node.data);
      if (update) {
        this.update();
      }
    }
  }

  private getParentNode(node: FlatNode): FlatNode | null {
    return this.treeControl.getParentNode(node);
  }

  private addChild(count: number, direction?: Direction): void {
    const single = count == 1;
    const node = this.selectionData as ViewParent;
    const orientation = this.vertical ? Orientation.Horizontal : Orientation.Vertical;
    let childNode: View;
    const source: any = {
      type: 'linear-layout',
      minWidth: single ? '60px' : undefined,
      minHeight: single ? '150px' : undefined,
      orientation,
      gap: '16px'
    };
    const end = direction == Direction.End;
    for (let i = 0; i < count; i++) {
      const child = node.create<View>(source);
      childNode = child;
      if (end) {
        node.children.push(child);
      } else {
        node.children.unshift(child);
      }
    }
    const selection = single ? childNode : node;
    this.expansionModel.select(selection.id);
    this.closeMenu();
    this.update(selection);
  }

  addLayout(direction: Direction): void {
    this.addChild(1, direction);
  }

  addWidget(item: ViewItem): void {
    const type = item.value;
    const widget = this.config.create<View>({ type });
    widget['title'] = item.name;
    const node = this.selectionData as ViewParent;
    node.children.push(widget);
    if (!node.minHeight) {
      delete node.minHeight;
    }
    if (!node.minWidth) {
      delete node.minWidth;
    }
    this.expansionModel.select(node.id);
    this.closeMenu();
    this.update(widget);
  }

  split(count: number): void {
    this.addChild(count);
  }

  clearCut(): void {
    const node = this.nodeCut;
    if (node?.disabled) {
      delete node.disabled;
      this.clipboard.clearContent();
    }
  }

  cutNode(): void {
    this.clearCut();
    const node = this.selection;
    const nodeAsString = jsonStringify(node.data, true, 2);
    this.clipboard.beginCopy(nodeAsString);
    node.disabled = true;
    this.nodeCut = node;
    this.closeMenu();
  }

  copyNode(): void {
    this.clearCut();
    const node = this.selection;
    const nodeAsString = jsonStringify(node.data, true, 2);
    this.clipboard.beginCopy(nodeAsString);
    this.closeMenu();
  }

  cloneNode(): void {
    this.clearCut();
    const node = this.selection;
    const view = node.data;
    const copiedNode = jsonParse(view, true, 2);
    const child = view.create<View>(copiedNode);
    const siblings = (node.parent.data as ViewParent).children;
    const index = siblings.indexOf(view) + 1;
    siblings.splice(index, 0, child);
    this.expansionModel.select(child.id);
    this.update();
    this.closeMenu();
  }

  pasteNode(): void {
    if (this.nodeCut) {
      this.deleteNode(this.nodeCut, false);
    }
    const node = this.selection;
    const view = node.data;
    const copiedNode = JSON.parse(this.copiedNode);
    const child = view.create<View>(copiedNode);
    const siblings = (view as ViewParent).children;
    const index = siblings.indexOf(view) + 1;
    siblings.splice(index, 0, child);
    this.expansionModel.select(view.id);
    this.update(view);
    this.closeMenu();
  }

  moveNode(direction: Direction): void {
    this.clearCut();
    const node = this.selection;
    const slack = direction == Direction.Up ? -1 : 1;
    const children = (node.parent.data as ViewParent).children;
    const fromIndex = children.indexOf(node.data);
    const toIndex = fromIndex + slack;
    moveItemInArray(children, fromIndex, toIndex);
    this.update();
  }

  rotate(): void {
    const node = this.selection;
    const view = node.data;
    view.orientation = this.vertical ? Orientation.Horizontal : Orientation.Vertical;
    this.update();
  }

  /** DND */
  /**
   * This constructs an array of nodes that matches the DOM
   */
  private visibleNodes(): View[] {
    const result = [];

    function addExpandedChildren(node: View, expanded: string[]) {
      result.push(node);
      if (expanded.includes(node.id)) {
        (node as ViewParent).children.map((child) => addExpandedChildren(child, expanded));
      }
    }

    this.dataSource.data.forEach((node: View) => {
      addExpandedChildren(node, this.expandedNodes);
    });
    return result;
  }

  /**
   * Handle the drop - here we rearrange the data based on the drop event,
   * then rebuild the tree.
   * */
  drop(event: CdkDragDrop<string[]>): void {

    // ignore drops outside of the tree
    if (!event.isPointerOverContainer) {
      return;
    }

    if (ignoreDrop(event)) {
      return;
    }

    // construct a list of visible nodes, this will match the DOM.
    // the cdkDragDrop event.currentIndex lives with visible nodes.
    // it calls rememberExpandedTreeNodes to persist expand state
    const visibleNodes = this.visibleNodes();

    const treeData = this.dataSource.data;

    // recursive find function to find siblings of node
    function findNodeSiblings(arr: Array<any>, id: string): Array<any> {
      let result: any[], subResult: any[];
      arr.forEach((item, _i) => {
        if (item.id === id) {
          result = arr;
        } else if (item.children) {
          subResult = findNodeSiblings(item.children, id);
          if (subResult) result = subResult;
        }
      });
      return result;
    }

    // determine where to insert the node
    const nodeAtDest = visibleNodes[event.currentIndex];
    const newSiblings = findNodeSiblings(treeData, nodeAtDest.id);
    if (!newSiblings) return;
    const insertIndex = newSiblings.findIndex(s => s.id === nodeAtDest.id);

    // remove the node from its old place
    const node = event.item.data;
    const siblings = findNodeSiblings(treeData, node.id);
    if (!siblings) return;
    const siblingIndex = siblings.findIndex(n => n.id === node.id);
    const nodeToInsert: View = siblings.splice(siblingIndex, 1)[0];
    if (nodeAtDest.id === nodeToInsert.id) return;

    // ensure validity of drop - must be same level
    const nodeAtDestFlatNode = this.dataNodes.find((n) => nodeAtDest.id === n.id);
    if (this.validateDrop && nodeAtDestFlatNode.level !== node.level) {
      this.editor.showMessage('Items can only be moved within the same level.', 'warn')
      return;
    }

    // insert node 
    newSiblings.splice(insertIndex, 0, nodeToInsert);

    // rebuild tree with updated data
    this.update();
  }

  /**
   * Experimental - opening tree nodes as you drag over them
   */
  dragStart(): void {
    this.dragging = true;
  }

  dragRelease(): void {
    this.dragging = false;
  }

  dragHoverStart(node: FlatNode): void {
    node.hovering = true;
    if (this.dragging) {
      if (this.expandTimeout) {
        clearTimeout(this.expandTimeout);
      }
      this.expandTimeout = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        this.treeControl.expand(node);
      }, 1000);
    }
  }

  dragHoverEnd(node: FlatNode): void {
    delete node.hovering;
    if (this.dragging) {
      if (this.expandTimeout) {
        clearTimeout(this.expandTimeout);
      }
    }
  }

  dragDisabled(node: FlatNode): boolean {
    return this.isRoot(node) || node.disabled;
  }

  toggleSelection(node: FlatNode): void {
    this.expansionModel.toggle(node.id);
  }
  /** DND */

}

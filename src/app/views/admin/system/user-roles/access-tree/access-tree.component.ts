import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { SelectionModel } from '@angular/cdk/collections';
import { FlatTreeControl } from '@angular/cdk/tree';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { Base } from '../../../../../commons/base';
import { AccessNode, FlatNode } from '../user-roles.model';
import { CheckListDatabase } from './check-list-db';

class TreeControl extends FlatTreeControl<FlatNode> {

  /* Get the parent node of a node */
  getParentNode(node: FlatNode): FlatNode | null {
    const currentLevel = this.getLevel(node);

    if (currentLevel < 1) {
      return null;
    }

    const { dataNodes } = this;

    const startIndex = dataNodes.indexOf(node) - 1;

    for (let i = startIndex; i >= 0; i--) {
      const currentNode = dataNodes[i];

      if (this.getLevel(currentNode) < currentLevel) {
        return currentNode;
      }
    }
  }

}

@Component({
  standalone: false,
  selector: 'access-tree',
  templateUrl: './access-tree.component.html',
  styleUrls: ['./access-tree.component.scss'],
  providers: [CheckListDatabase]
})
export class AccessTreeComponent extends Base implements OnInit, OnChanges {

  @Output('change') change$ = new EventEmitter<any>();

  @Input() model: string[];

  @Input('readonly') set _readonly(value: any) {
    this.readonly = coerceBooleanProperty(value);
  }

  readonly: boolean;

  isLoading: boolean = true;

  /** Map from nested node to flattened node. This helps us to keep the same object for selection */
  private nestedNodeMap = new Map<AccessNode, FlatNode>();

  /** A selected parent node to be inserted */
  selectedParent: FlatNode | null = null;

  treeControl: TreeControl;

  private treeFlattener: MatTreeFlattener<AccessNode, FlatNode>;

  dataSource: MatTreeFlatDataSource<AccessNode, FlatNode>;

  /** The selection for checklist */
  checklistSelection = new SelectionModel<FlatNode>(true /* multiple */);

  private getLevel = (node: FlatNode) => node.level;

  private isExpandable = (node: FlatNode) => node.expandable;

  private getChildren = (node: AccessNode): AccessNode[] => node.children;

  hasChild = (_: number, _nodeData: FlatNode) => _nodeData.expandable;

  /**
   * Transformer to convert nested node to flat node. Record the nodes in maps for later use.
   */
  private transformer = (node: AccessNode, level: number) => {
    const existingNode = this.nestedNodeMap.get(node);
    const flatNode = existingNode && existingNode.item === node.item ? existingNode : new FlatNode();
    flatNode.id = node.id;
    flatNode.item = node.item;
    flatNode.level = level;
    flatNode.expandable = !!node.children?.length;
    this.nestedNodeMap.set(node, flatNode);
    return flatNode;
  };

  constructor(private db: CheckListDatabase) {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.db.isLoading$.subscribe(x => this.isLoading = x));
    this.treeFlattener = new MatTreeFlattener(
      this.transformer,
      this.getLevel,
      this.isExpandable,
      this.getChildren
    );
    this.treeControl = new TreeControl(this.getLevel, this.isExpandable);
    this.dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

    this.addSubscription(this.db.dataChange.subscribe(data => {
      this.dataSource.data = data;
      if (!data?.length) {
        return;
      }
      this.setInitialSelection();
      this.treeControl.expandAll();
    }));

  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.model?.currentValue;
    const previousValue = changes.model?.previousValue;
    if (!this.readonly) {
      if (!previousValue && !!currentValue) {
        this.setInitialSelection(true);
      }
      return;
    }
    if (!!currentValue && currentValue != previousValue) {
      if (!previousValue && !currentValue.length) {
        return;
      }
      this.setInitialSelection(true);
    }
  }

  private setInitialSelection(clear?: boolean): void {
    if (!this.dataSource?.data?.length || !this.model?.length) {
      return;
    }
    const selection = this.treeControl.dataNodes.filter(x => !x.expandable && this.model.includes(x.id));
    if (clear) {
      this.checklistSelection.clear();
    }
    this.checklistSelection.select(...selection);
  }

  /** Whether all the descendants of the node are selected. */
  descendantsAllSelected(node: FlatNode): boolean {
    const descendants = this.treeControl.getDescendants(node);
    const descAllSelected =
      descendants.length > 0 &&
      descendants.every(child => {
        return this.checklistSelection.isSelected(child);
      });
    return descAllSelected;
  }

  /** Whether part of the descendants are selected */
  descendantsPartiallySelected(node: FlatNode): boolean {
    const descendants = this.treeControl.getDescendants(node);
    const result = descendants.some(child => this.checklistSelection.isSelected(child));
    return result && !this.descendantsAllSelected(node);
  }

  /** Toggle the item selection. Select/deselect all the descendants node */
  itemSelectionToggle(node: FlatNode): void {
    this.checklistSelection.toggle(node);
    const descendants = this.treeControl.getDescendants(node);
    this.checklistSelection.isSelected(node)
      ? this.checklistSelection.select(...descendants)
      : this.checklistSelection.deselect(...descendants);

    // Force update for the parent
    descendants.forEach(child => this.checklistSelection.isSelected(child));
    this.checkAllParentsSelection(node);
    this.emitSelectionChanged();
  }

  /** Toggle a leaf item selection. Check all the parents to see if they changed */
  leafItemSelectionToggle(node: FlatNode): void {
    this.checklistSelection.toggle(node);
    this.checkAllParentsSelection(node);
    this.emitSelectionChanged();
  }

  private emitSelectionChanged(): void {
    const event = new Event('selectionChange');
    const selection = this.checklistSelection.selected
      .filter(x => x.id && !x.expandable)
      .map(x => +x.id)
      .sort((a, b) => a - b);
    event['selection'] = selection;
    this.change$.emit(event);
  }

  /* Checks all the parents when a leaf node is selected/unselected */
  checkAllParentsSelection(node: FlatNode): void {
    const { treeControl } = this;
    let parent: FlatNode | null = treeControl.getParentNode(node);
    while (parent) {
      this.checkRootNodeSelection(parent);
      parent = treeControl.getParentNode(parent);
    }
  }

  /** Check root node checked state and change it accordingly */
  checkRootNodeSelection(node: FlatNode): void {
    const nodeSelected = this.checklistSelection.isSelected(node);
    const descendants = this.treeControl.getDescendants(node);
    const descAllSelected =
      descendants.length > 0 &&
      descendants.every(child => {
        return this.checklistSelection.isSelected(child);
      });
    if (nodeSelected && !descAllSelected) {
      this.checklistSelection.deselect(node);
    } else if (!nodeSelected && descAllSelected) {
      this.checklistSelection.select(node);
    }
  }

}

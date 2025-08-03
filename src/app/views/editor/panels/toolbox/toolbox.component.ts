import { CdkDragRelease, CdkDragStart } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Base } from '../../../../commons/base';
import { Widget } from '../../../../views/dashboard/dynamic/models/widgets/widget';
import { IPanel, ViewTab } from '../../models/editor';
import { CdkDragEvent, TabEvent } from '../../models/events';
import { ViewGroup, ViewItem } from '../../models/view-groups';
import { EditorService } from '../../services/editor.service';

@Component({
  standalone: false,
  selector: 'toolbox',
  templateUrl: './toolbox.component.html',
  styleUrls: ['./toolbox.component.scss'],
  host: {
    'class': 'flex flex-col w-full',
    '[style.--row-height]': 'rowHeightPx'
  }
})
export class ToolboxComponent extends Base implements OnInit, OnChanges {

  @Output('drag') drag$ = new EventEmitter<CdkDragEvent<ViewItem>>();

  @Input() config: any; // selection

  @Input() width: number;

  readonly rowHeight: number = 84;

  groups: ViewGroup[] = [];

  get columns(): number {
    return this.width <= 270 ? 1 : this.width >= 440 ? 3 : 2;
  }

  get rowHeightPx(): string {
    return `${this.rowHeight}px`;
  }

  constructor(private editor: EditorService) {
    super()
  }

  ngOnInit(): void {
    this.addSubscription(this.editor.event.tab$.subscribe((event: TabEvent) => {
      if (!event) {
        return;
      }
      const tab = event.tab;
      const panel = event.panel;
      if (tab != ViewTab.Toolbox || !panel) {
        return;
      }
      const found = this.editor.getViewGroup(panel);
      if (!found) {
        return;
      }
      this.groups.forEach(x => x.expand = x == found);
    }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.config?.currentValue;
    const previousValue = changes.config?.previousValue;
    if (currentValue && currentValue != previousValue) {
      this.createGroups();
    }
  }

  private createGroups(): void {
    const groups = this.editor.viewGroups;
    this.setExpansion(groups);
    this.updateGroups();
    this.groups = groups;
  }

  private updateGroups(): void {
    const group = this.editor.filtersGroup;
    if (!group) {
      return;
    }
    const { config } = this;
    const items = group.items;
    if (config instanceof Widget) {
      const allowedFilters = config.filters.allowedFilters as string[];
      this.editor.updateFiltersGroup(group, allowedFilters);
    } else {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const ribbon = item.ribbon;
        if (ribbon?.right) {
          delete ribbon.right;
        }
      }
    }
  }

  private setExpansion(groups: IPanel[]): void {
    const expand = this.editor.panelExpansion;
    if (!groups.length) {
      return;
    }
    const panel = expand?.panel;
    let group: IPanel;
    if (panel && expand.expanded) {
      group = groups.find(x => x.name == panel);
    }
    if (!group) {
      group = groups[1];
    }
    group.expand = true;
  }

  getDropList(group: ViewGroup): string[] {
    return group.name == 'filters' ? this.editor.filterDropList : this.editor.dropList;
  }

  iconStyle(item: ViewItem | ViewGroup): any {
    const style: any = {};
    const rotation = item.iconRotation;
    if (rotation) {
      style.transform = `rotate(${rotation})`;
    }
    return style;
  }

  /** Predicate function that doesn't allow items to be dropped into a list. */
  noReturnPredicate() {
    return false;
  }

  dragStart(event: CdkDragStart<ViewItem>): void {
    const evt = { source: event.source, dragging: true };
    this.drag$.emit(evt);
    this.editor.emitDragging(evt);
  }

  dragRelease(event: CdkDragRelease<ViewItem>): void {
    const evt = { source: event.source, dragging: false };
    this.drag$.emit(evt);
    this.editor.emitDragging(evt);
  }

  onExpand(group: IPanel): void {
    group.expand = true;
    this.editor.panelExpansion = {
      tab: ViewTab.Toolbox,
      panel: group.name,
      expanded: true
    };
  }

  onCollapse(group: IPanel): void {
    group.expand = false;
    const expand = this.editor.panelExpansion;
    if (expand.tab == ViewTab.Toolbox && expand.panel == group.name) {
      expand.expanded = false;
    }
  }

}

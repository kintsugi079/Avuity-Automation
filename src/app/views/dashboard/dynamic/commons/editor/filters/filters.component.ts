import { CdkDragDrop, CdkDragEnter, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BaseMoment } from '../../../../../../commons/base.moment';
import { CdkDragEvent } from '../../../../../../views/editor/models/events';
import { ViewItem } from '../../../../../../views/editor/models/view-groups';
import { EditorService } from '../../../../../../views/editor/services/editor.service';
import { ignoreDrop, isSameContainer } from '../../../../../../views/editor/utils/dnd-util';
import { DateRangeFilter } from '../../../models/filters/date-range-filter';
import { createFilter } from '../../../models/filters/factory';
import { Filter } from '../../../models/filters/filter';
import { FilterType } from '../../../models/filters/filter-type';
import { Filters } from '../../../models/filters/filters';
import { IWidgetBll } from '../../../models/widget.bll';

@Component({
  standalone: false,
  selector: 'filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent extends BaseMoment implements OnInit {

  @Input() config!: Filters;

  @Input() bll!: IWidgetBll;

  @Input() active?: boolean;

  dragging: boolean; // DND

  availableFilters: ViewItem[];

  private initialValues: any;

  get id(): string {
    return this.config.id;
  }

  get rows(): Filter[][] {
    return this.config.rows;
  }

  get lockFilters(): boolean {
    return this.config.lockFilters;
  }

  get allowedFilters(): FilterType[] {
    return this.config.allowedFilters;
  }

  get hasFilters(): boolean {
    return !!this.rows?.length;
  }

  get form(): FormGroup {
    return this.bll.form;
  }

  get dropList(): string[] {
    return this.editor.filterDropList;
  }

  get dropIndicator(): boolean {
    return this.dragging || this.editor.filterDropIndicator;
  }

  get dirty(): boolean {
    return this.form?.dirty || this.bll.dateChanged || this.bll.timeChanged;
  }

  get valid(): boolean {
    return this.form?.valid && !this.bll.dateError && !this.bll.timeError;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canApply(): boolean {
    return this.dirty && this.valid;
  }

  get addedFilters(): string[] {
    return this.config.fields.map(x => x.type);
  }

  constructor(private editor: EditorService) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.updateFiltersGroup();
    this.addSubscription(this.editor.event.drag$.subscribe((event: CdkDragEvent<ViewItem>) => {
      this.dragging = event.dragging;
    }));
  }

  private updateFiltersGroup(): void {
    const group = this.editor.filtersGroup;
    if (!group) {
      return;
    }
    this.editor.updateFiltersGroup(group, this.allowedFilters, false);
    const items = group.items.filter(x => !x.disabled);
    this.availableFilters = items;
  }

  private update(action?: string): void {
    this.editor.update();
    if (action) {
      this.editor.emitFiltersUpdated(action);
    }
  }

  private createForm(): void {
    const form = new FormGroup({});
    this.bll.setForm(form);
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i];
      const length = row?.length;
      if (!length) {
        continue;
      }
      for (let j = 0; j < length; j++) {
        const filter = row[j];
        const type = filter.type;
        let defaultValue = filter.defaultValue;
        if (type == FilterType.Weekdays && !defaultValue) {
          defaultValue = this.bll.weekdays;
        }
        const required = filter.required;
        const validations = [];
        if (required) {
          validations.push(Validators.required);
        }
        if (filter.createForm) {
          const control = new FormControl(defaultValue, validations);
          form.addControl(type, control);
        }
      }
    }
    this.initialValues = form.value;
  }

  entered(event: CdkDragEnter<any>): void {
    const type = event.item.data.value as FilterType;
    this.validateDrop(this.config, type);
  }

  drop(event: CdkDragDrop<any>): void {

    if (!event.isPointerOverContainer) {
      this.editor.showMessage('Dropped outside', 'info');
      return;
    }

    const container = this.config;

    const item = event.item.data;
    const previousIndex = event.previousIndex;
    const currentIndex = event.currentIndex;

    if (item instanceof ViewItem) {
      const type = item.value as FilterType;
      if (!this.validateDrop(container, type)) {
        return;
      }
      const filter = createFilter({
        type,
        primary: item.primary,
        multiple: item.multiple
      });
      this.rows.splice(currentIndex, 0, [filter]);
    } else {
      if (!isSameContainer(event)) {
        return;
      }
      if (ignoreDrop(event)) {
        return;
      }
      const array = container.rows;
      moveItemInArray(array, previousIndex, currentIndex);
    }
    this.createForm();
    this.form.markAsDirty();
    this.update();
  }

  private validateDrop(container: Filters, filter: FilterType): boolean {
    const found = container.fields.find(x => x.type == filter);
    const name = filter.titlecase();
    if (found) {
      this.editor.showMessage(`${name} filter already added`, 'warn');
      return false;
    } else {
      const allowedFilters = container.allowedFilters || [];
      if (!allowedFilters.includes(filter)) {
        this.editor.showMessage(`${name} filter not allowed for this widget`, 'warn');
        return false;
      }
    }
    return true;
  }

  isAdded(item: ViewItem): boolean {
    return this.addedFilters.includes(item.value);
  }

  addFilter(item: ViewItem): void {
    const filter = createFilter({
      type: item.value,
      primary: item.primary,
      multiple: item.multiple
    });
    this.rows.push([filter]);
    this.createForm();
    this.form.markAsDirty();
    this.update();
  }

  apply(): void {
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i];
      const length = row?.length;
      if (!length) {
        continue;
      }
      for (let j = 0; j < length; j++) {
        const filter = row[j];
        const type = filter.type;
        switch (type) {
          case FilterType.DateRange:
            const df = filter as DateRangeFilter;
            const selection = this.bll.dateSelection;
            if (df.hideCalendars) {
              const label = selection.label; // displable label
              const key = df.getKey(label); // savable label
              if (key) filter.defaultValue = { label: key };
            } else {
              filter.defaultValue = selection;
            }
            break;
          case FilterType.TimeRange:
            filter.defaultValue = this.bll.timeRange;
            break;
          default:
            filter.defaultValue = this.bll.get(type);
            break;
        }
      }
    }
    this.markAsPristine();
    this.form.markAsPristine();
    this.update('apply');
  }

  private markAsPristine(): void {
    this.bll.dateChanged = false;
    this.bll.timeChanged = false;
    this.bll.dateError = false;
    this.bll.timeError = false;
  }

  reset(): void {
    this.markAsPristine();
    this.form.reset(this.initialValues);
    this.update('reset');
  }

  delete(): void {
    this.config.rows = [];
    this.createForm();
    this.update('deleteAll');
  }

  deleteRow(event: any, row: Filter[]): void {
    this.stopEvent(event);
    row.forEach(x => this.form.removeControl(x.type));
    this.rows.remove(row);
    this.form.markAsDirty();
    this.update('deleteRow');
  }

  dragStart(): void {
    this.dragging = true;
  }

  dragRelease(): void {
    this.dragging = false;
  }

  onClick(): void {
    if (this.hasFilters) {
      return;
    }
    this.editor.emitTab({ tab: 'toolbox', panel: 'filters' });
  }

}

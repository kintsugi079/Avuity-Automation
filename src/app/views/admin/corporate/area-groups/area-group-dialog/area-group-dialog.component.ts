import { SelectionModel } from '@angular/cdk/collections';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ResizeSensor } from 'css-element-queries';
import { debounceTime, finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { isNullOrEmpty, isUndefined } from '../../../../../utils/utils';
import { Area, AreaFilterParams, AreaGroupVM } from '../area-groups.model';
import { AreaGroupDetailBll } from './area-group-detail.bll';

interface DialogData {
  group: AreaGroupVM;
  flow: 'readonly' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-area-group-dialog',
  templateUrl: './area-group-dialog.component.html',
  styleUrls: ['./area-group-dialog.component.scss'],
  providers: [AreaGroupDetailBll]
})
export class AreaGroupDialogComponent extends Base implements OnInit {

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  nameFilter = new FormControl();

  typeFilter = new FormControl();

  dataSource: MatTableDataSource<Area>;

  selection: SelectionModel<string> = new SelectionModel<string>(true, []);

  readonly extraHeaderColumns: string[] = [
    'header-select',
    'header-index',
    'header-name',
    'header-type'
  ];

  readonly displayedColumns: string[] = [
    'select',
    'index',
    'name',
    'type'
  ];

  private filters: AreaFilterParams = {};

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get group(): AreaGroupVM {
    return this.data.group;
  }

  get flow(): string {
    return this.data.flow;
  }

  get isViewOnly(): boolean {
    return !this.isEditFlow && !this.isCreationFlow;
  }

  get isEditFlow(): boolean {
    return this.flow == 'edit';
  }

  get isCreationFlow(): boolean {
    return this.flow == 'create';
  }

  get title(): string {
    const txt = 'Area Group';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.group.name}`;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canSave(): boolean {
    const canSave = !this.isOperationRunning && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return this.form.valid && this.selection.hasValue();
  }

  get dirty(): boolean {
    return this.form.dirty || this.isTableDirty;
  }

  get isTableDirty(): boolean {
    return !this.selection.selected.equals(this.selectedAreas);
  }

  get isSmallScreen(): boolean {
    return this.contentSize < 400;
  }

  get singleColumn(): boolean {
    return this.isSmallScreen;
  }

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get areas(): Area[] {
    return this.bll.areas;
  }

  get selectedAreas(): string[] {
    return this.bll.selectedAreas;
  }

  get tableData(): Area[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get hasTableData(): boolean {
    return !isUndefined(this.totalCount);
  }

  constructor(
    private dialogRef: MatDialogRef<AreaGroupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: AreaGroupDetailBll
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.createForm();

    this.bll.init(this.group);

    this.addSubscription(this.bll.areas$.subscribe(() => {
      this.updateTable();
      this.setSelection();
    }));

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((AreaName: string) => {
        this.onFilter({ AreaName });
      }));

    this.addSubscription(this.typeFilter.valueChanges
      .pipe(debounce)
      .subscribe((areaTypeName: string) => {
        this.onFilter({ areaTypeName });
      }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private createForm(): void {
    const a = this.group;
    a.weekDays = this.isCreationFlow ? ['0', '1', '2', '3', '4', '5', '6'] : a.weekDays;
    this.form = this.formBuilder.group({
      name: [a.name, Validators.required],
      locationId: [a.locationId, Validators.required],
      buildingId: [a.buildingId, Validators.required],
      floorId: [a.floorId, Validators.required],
      weekDays: [a.weekDays, Validators.required]
    });
    this.storeValues();
  }

  private storeValues(pristine: boolean = true): void {
    this.initialValues = this.form.value;
    if (pristine) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      if (control.disabled) {
        this.initialValues[x] = control.value;
      }
    });
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  showHint(key: string): boolean {
    return !this.get(key);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.group);
  }

  onEdit(): void {
    this.data.flow = 'edit';
  }

  onReset(): void {
    this.form.reset(this.initialValues);
    this.setSelection();
  }

  onSave(): void {
    this.busy = true;
    let url = 'area-group/create';
    const formData = new FormData();
    const groupName = this.get('name');
    const ids = this.selection.selected.join();
    if (this.isEditFlow) {
      url = 'area-group/update';
      formData.append('id', this.group.id);
    }
    formData.append('groupName', groupName);
    formData.append('FloorId', this.get('floorId'));
    formData.append('weekDays', JSON.stringify(this.get('weekDays')));
    formData.append('AreaIds', ids);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `Area Group "${groupName}" created`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.bll.errorFn
      }), 'saveAreaGroupSub');
  }

  private updateTable(reset?: boolean): void {
    if (!this.areas) {
      return;
    }
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.areas);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.areas.filter((x: Area) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: Area[]): void {
    this.dataSource = new MatTableDataSource(data);
  }

  private setSelection(): void {
    const selection = this.selection;
    if (selection.hasValue()) {
      selection.clear();
    }
    selection.select(...this.selectedAreas);
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'name' && direction) {
        const x = a.AreaName || '';
        const y = b.AreaName || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else if (column == 'type' && direction) {
        const x = a.areaTypeName || '';
        const y = b.areaTypeName || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a.AreaId;
        const y = b.AreaId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

  rowIndex(i: number): number {
    return (i + 1);
  }

  private onFilter(param: AreaFilterParams): void {
    const entries = Object.entries(param);
    for (const [key, value] of entries) {
      const val = (value || '').trim();
      if (isNullOrEmpty(val)) {
        delete this.filters[key];
      } else {
        this.filters[key] = val;
      }
    }
    this.updateTable();
  }

  toggle(row: Area): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    selection.toggle(row.AreaId);
  }

  isSelected(row: Area): boolean {
    const selection = this.selection;
    return selection && selection.isSelected(row.AreaId);
  }

  /** Whether the number of selected elements matches the total number of rows in the current page. */
  isAllSelected(): boolean {
    const selection = this.selection;
    if (!selection || !selection.hasValue() || !this.hasTableData) {
      return false;
    }
    return selection.selected.length == this.tableData.length;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows(): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    if (this.isAllSelected()) {
      selection.clear();
      return;
    }
    if (!this.hasTableData) {
      return;
    }
    const rows = this.tableData.map(x => x.AreaId);
    selection.select(...rows);
  }

}

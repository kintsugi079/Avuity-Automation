import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { ExportColumn, exportAs } from '../../../../utils/export';
import { isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaCategoriesBll } from './area-categories.bll';
import { AreaCategory, AreaCategoryVM, FilterParams } from './area-categories.model';
import { AreaCategoryDialogComponent } from './area-category-dialog/area-category-dialog.component';

@Component({
  standalone: false,
  selector: 'app-area-categories',
  templateUrl: './area-categories.page.html',
  styleUrls: ['./area-categories.page.scss'],
  providers: [AreaCategoriesBll]
})
export class AreaCategoriesPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private data: AreaCategoryVM[]; // all data

  private filters: FilterParams = {};

  isLoading: boolean;

  busy: boolean;

  headers: string[];

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  descFilter = new FormControl();

  dataSource: MatTableDataSource<AreaCategoryVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-name',
    'header-description',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'name',
    'description',
    'star'
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Area Category ID', key: 'id' },
    { name: 'Category Name', key: 'name' },
    { name: 'Category Description', key: 'description' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): AreaCategoryVM[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canView(): boolean {
    return !this.isLoading;
  }

  get canCreate(): boolean {
    return !this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading;
  }

  get canDelete(): boolean {
    return !this.isLoading;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(public bll: AreaCategoriesBll, private dialog: MatDialog) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAreaCategories();

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((name: string) => {
        this.onFilter({ name });
      }));

    this.addSubscription(this.descFilter.valueChanges
      .pipe(debounce)
      .subscribe((description: string) => {
        this.onFilter({ description });
      }));
  }

  private onFilter(param: FilterParams): void {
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

  private subscribeData(): void {
    this.addSubscription(this.bll.categories$
      .subscribe((data: AreaCategory[]) => {
        if (this.isDestroyed) {
          return;
        }
        this.data = data.map((x: AreaCategory) => {
          return {
            id: x.AreaCategoryId,
            name: x.categoryName,
            description: x.categoryDesc
          };
        });
        this.onUpdateTable(this.data);
      }));
  }

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.data);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.data.filter((x: AreaCategoryVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AreaCategoryVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.descFilter.reset('', opts);
    this.filters = {};
    this.updateTable(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.updateTable();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(format, this.tableData, columns, 'Area-Categories');
  }

  openCategory(category: AreaCategoryVM): void {
    const data = { category, flow: 'view' };
    this.openDialog(data);
  }

  createCategory(): void {
    const data = { category: {}, flow: 'create' };
    this.openDialog(data);
  }

  editCategory(a: AreaCategoryVM): void {
    const obj = copy(a);
    const data = { category: obj, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AreaCategoryDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AreaCategoryVM) => {
        if (!result) {
          return;
        }
        this.bll.loadAreaCategories();
      });
  }

  presentPopover(a: AreaCategoryVM): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Area Category',
      question: `Are you sure you want to delete area category <strong>${a.name}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteCategory(a);
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'name' && direction) {
        const x = a.name;
        const y = b.name;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'description' && direction) {
        const x = a.description;
        const y = b.description;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}

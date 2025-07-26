import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { copy } from '../../../utils/copy';
import { isNullOrEmpty } from '../../../utils/utils';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { DeleteConfirmationComponent } from '../../shared/dialogs/delete-confirmation/delete-confirmation.component';
import { AssetTypesBll } from './asset-types.bll';
import { AssetType, AssetTypeVM, FilterParams } from './asset-types.model';
import { AssetTypeDialogComponent } from './asset-type-dialog/asset-type-dialog.component';

@Component({
  standalone: false,
  selector: 'app-asset-types',
  templateUrl: './asset-types.page.html',
  styleUrls: ['./asset-types.page.scss'],
  providers: [AssetTypesBll]
})
export class AssetTypesPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private data: AssetTypeVM[]; // all data

  private filters: FilterParams = {};

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  idFilter = new FormControl();

  nameFilter = new FormControl();

  dataSource: MatTableDataSource<AssetTypeVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-id',
    'header-name',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'id',
    'name',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): AssetTypeVM[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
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

  constructor(public bll: AssetTypesBll, private dialog: MatDialog) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAssetTypes();

    const debounce = debounceTime(200);
    this.addSubscription(this.idFilter.valueChanges
      .pipe(debounce)
      .subscribe((id: string) => {
        this.onFilter({ id });
      }));

    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((name: string) => {
        this.onFilter({ name });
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
    this.addSubscription(this.bll.assetTypes$
      .subscribe((data: AssetType[]) => {
        if (this.isDestroyed) {
          return;
        }
        this.data = data.map((x: AssetType) => {
          return {
            id: x.assetTypeId,
            name: x.assetTypeName,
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
    const data = this.data.filter((x: AssetTypeVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AssetTypeVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.idFilter.reset('', opts);
    this.nameFilter.reset('', opts);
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

  // mouse over event
  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      }
    }
    else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      }
    }
  }

  openAssetType(assetType: AssetTypeVM): void {
    const data = { assetType, flow: 'view' };
    this.openDialog(data);
  }

  createAssetType(): void {
    const data = { assetType: {}, flow: 'create' };
    this.openDialog(data);
  }

  editAssetType(a: AssetTypeVM): void {
    const obj = copy(a);
    const data = { assetType: obj, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AssetTypeDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AssetTypeVM) => {
        if (!result) {
          return;
        }
        this.bll.loadAssetTypes();
      });
  }

  presentPopover(a: AssetTypeVM): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Asset Type',
      question: `Are you sure you want to delete asset type <strong>${a.name}<strong>?`,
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
        this.bll.deleteAssetType(a);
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
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}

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
import { AssetsBll } from './assets.bll';
import { Asset, AssetVM, FilterParams } from './assets.model';
import { AssetDialogComponent } from './asset-dialog/asset-dialog.component';

@Component({
  standalone: false,
  selector: 'app-assets',
  templateUrl: './assets.page.html',
  styleUrls: ['./assets.page.scss'],
  providers: [AssetsBll]
})
export class AssetsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private data: AssetVM[]; // all data

  private filters: FilterParams = {};

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  idFilter = new FormControl();

  nameFilter = new FormControl();

  typeFilter = new FormControl();

  dataSource: MatTableDataSource<AssetVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-id',
    'header-name',
    'header-type',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'id',
    'name',
    'type',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): AssetVM[] {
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

  constructor(public bll: AssetsBll, private dialog: MatDialog) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    
    this.addSubscription(this.bll.assetTypes$.subscribe(() => {
      //this.handleQueryParams();
    }));

    this.bll.loadAssets();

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

    this.addSubscription(this.typeFilter.valueChanges
      .pipe(debounce)
      .subscribe((typeId: string) => {
        this.onFilter({ typeId });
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
    this.addSubscription(this.bll.assets$
      .subscribe((data: Asset[]) => {
        if (this.isDestroyed) {
          return;
        }
        this.data = data.map((x: Asset) => {
          return {
            id: x.assetId,
            name: x.assetName,
            type: x.assetTypeName,
            typeId: x.assetTypeId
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
    const data = this.data.filter((x: AssetVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AssetVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.idFilter.reset('', opts);
    this.nameFilter.reset('', opts);
    this.typeFilter.reset('', opts);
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

  openAsset(asset: AssetVM): void {
    const data = { asset, flow: 'view' };
    this.openDialog(data);
  }

  createAsset(): void {
    const data = { asset: {}, flow: 'create' };
    this.openDialog(data);
  }

  editAsset(a: AssetVM): void {
    const obj = copy(a);
    const data = { asset: obj, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AssetDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AssetVM) => {
        if (!result) {
          return;
        }
        this.bll.loadAssets();
      });
  }

  presentPopover(a: AssetVM): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Asset',
      question: `Are you sure you want to delete asset <strong>${a.name}<strong>?`,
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
        this.bll.deleteAsset(a);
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
      }
      else if (column == 'type' && direction) {
        const x = a.type;
        const y = b.type;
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

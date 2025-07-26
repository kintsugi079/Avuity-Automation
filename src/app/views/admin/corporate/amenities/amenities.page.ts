import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AmenitiesBll } from './amenities.bll';
import { Amenity, AmenityVM, FilterParams } from './amenities.model';
import { AmenityDialogComponent } from './amenity-dialog/amenity-dialog.component';

@Component({
  standalone: false,
  selector: 'app-amenities',
  templateUrl: './amenities.page.html',
  styleUrls: ['./amenities.page.scss'],
  providers: [AmenitiesBll]
})
export class AmenitiesPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private data: AmenityVM[]; // all data

  private filters: FilterParams = {};

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  descFilter = new FormControl();

  dataSource: MatTableDataSource<AmenityVM>;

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

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): AmenityVM[] {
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

  constructor(public bll: AmenitiesBll, private dialog: MatDialog) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAmenities();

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
    this.addSubscription(this.bll.amenities$
      .subscribe((data: Amenity[]) => {
        if (this.isDestroyed) {
          return;
        }
        this.data = data.map((x: Amenity) => {
          return {
            id: x.AmenityId,
            name: x.Name,
            description: x.Description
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
    const data = this.data.filter((x: AmenityVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AmenityVM[]): void {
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

  openAmenity(amenity: AmenityVM): void {
    const data = { amenity, flow: 'view' };
    this.openDialog(data);
  }

  createAmenity(): void {
    const data = { amenity: {}, flow: 'create' };
    this.openDialog(data);
  }

  uploadAmenity(): void {
    const data = { amenity: {}, flow: 'upload' };
    this.openDialog(data);
  }

  editAmenity(a: AmenityVM): void {
    const obj = copy(a);
    const data = { amenity: obj, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AmenityDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AmenityVM) => {
        if (!result) {
          return;
        }
        this.bll.loadAmenities();
      });
  }

  presentPopover(a: AmenityVM): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Amenity',
      question: `Are you sure you want to delete amenity <strong>${a.name}<strong>?`,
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
        this.bll.deleteAmenity(a);
      });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'name' && direction) {
        const x = a.Name;
        const y = b.Name;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'description' && direction) {
        const x = a.DialogDataescription;
        const y = b.Description;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.AmenityId;
        const y = b.AmenityId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}

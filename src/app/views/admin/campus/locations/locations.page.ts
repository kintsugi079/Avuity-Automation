import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { Location } from '../model';
import { CreateEditLocationComponent } from './create-edit-location/create-edit-location.component';
import { LocationsBll } from './locations.bll';
import { ViewLocationComponent } from './view-location/view-location.component';

@Component({
  standalone: false,
  selector: 'app-locations',
  templateUrl: './locations.page.html',
  styleUrls: ['./locations.page.scss'],
  providers: [LocationsBll]
})
export class LocationsPage extends BasePage implements OnInit, AfterViewInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  isLoading: boolean;

  dataSource: MatTableDataSource<any>;

  searchLocation: string;

  searchZone: string;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  readonly displayedColumns: string[] = [
    'id',
    'location',
    'timeZone',
    'star'
  ];

  readonly searchHeaderColumns: string[] = [
    'header-id',
    'search-location',
    'search-zone',
    'header-star'
  ];

  locationsData: any;

  filterData: any;

  hasFilter: boolean = false;

  private _canView: boolean;

  private _canCreate: boolean;

  private _canUpdate: boolean;

  private _canDelete: boolean;

  get canView(): boolean {
    return this._canView;
  }

  get canCreate(): boolean {
    return !this.isLoading && this._canCreate;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  get canDelete(): boolean {
    return !this.isLoading && this._canDelete;
  }

  get totalCount(): number | undefined {
    return this.filterData?.length;
  }

  constructor(
    public bll: LocationsBll,
    private dialog: MatDialog
  ) {
    super(bll)
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.addSubscription(this.bll.locations$.subscribe(res => {
      this.locationsData = res
      this.filterData = this.locationsData;
      if (this.searchLocation) {
        this.filterData = this.bll.transform(this.filterData, 'locationName', this.searchLocation)
      }
      if (this.searchZone) {
        this.filterData = this.bll.transform(this.filterData, 'ZoneName', this.searchZone)
      }
      this.dataSource = new MatTableDataSource(this.filterData);
      this.dataSource.paginator = this.pager.paginator;
    }));

    this.loadLocations();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('locationView');
      this._canCreate = config?.includes('locationCreate');
      this._canUpdate = config?.includes('locationUpdate');
      this._canDelete = config?.includes('locationDelete');
    });
  }

  ngAfterViewInit(): void {
    const state = this.bll.router.currentNavigation()?.extras?.state as any;
    const LocationId = state?.locationId;
    if (LocationId) {
      this.viewLocation({ LocationId } as any);
      this.clearHistory();
    }
  }

  private loadLocations(): void {
    this.bll.loadLocations();
  }

  filter(): void {
    this.filterData = this.locationsData;

    if (this.searchLocation) {
      this.hasFilter = true
      this.filterData = this.bll.transform(this.filterData, 'locationName', this.searchLocation)
    }

    if (this.searchZone) {
      this.hasFilter = true
      this.filterData = this.bll.transform(this.filterData, 'ZoneName', this.searchZone)
    }

    if (!this.searchLocation && !this.searchZone) {
      this.hasFilter = false
    }
    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.pager.paginator;
  }

  allowed(location: Location): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(location.LocationId) : true;
  }

  viewLocation(location: Location): void {
    const data = { location };
    const dialogRef = this.dialog.open(ViewLocationComponent, {
      data,
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadLocations();
      }
    });
  }

  createEditLocation(type: string, location?: Location): void {
    const data = { type: type, location };
    const dialogRef = this.dialog.open(CreateEditLocationComponent, {
      data,
      width: '40rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadLocations();
      }
    })
  }

  deleteLocation(location: Location): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Location',
      question: `Are you sure you want to delete location <strong>${location.locationName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteLocation(location.LocationId);
      });
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'timeZone' && direction) {
        const x = a.ZoneName;
        const y = b.ZoneName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.locationName;
        const y = b.locationName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.filter();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  resetFilters(): void {
    this.searchLocation = null;
    this.searchZone = null;
    this.filter();
  }

}

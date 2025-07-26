import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { Neighborhood } from '../model';
import { CreateEditNeighborhoodComponent } from './create-edit-neighborhood/create-edit-neighborhood.component';
import { NeighborhoodsBll } from './neighborhoods.bll';
import { ViewNeighborhoodComponent } from './view-neighborhood/view-neighborhood.component';

@Component({
  standalone: false,
  selector: 'app-neighborhoods',
  templateUrl: './neighborhoods.page.html',
  styleUrls: ['./neighborhoods.page.scss'],
  providers: [NeighborhoodsBll]
})
export class NeighborhoodsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  isLoading: boolean;

  expandedElements: any[] = [];

  dataSource: MatTableDataSource<any>;

  searchNeighborhood: string;

  searchFloor: string;

  searchBuilding: string;

  searchMaxOccupancy: string;

  neighborhoodData: any;

  filterData: any;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  displayedColumns: string[] = [
    'id',
    'neighborhood',
    'building',
    'maxOccupancy',
    'star'
  ];

  searchHeaderColumns: string[] = [
    'header-id',
    'search-neighborhood',
    'search-building',
    'search-maxOccupancy',
    'header-star'
  ];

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
    public bll: NeighborhoodsBll,
    private dialog: MatDialog
  ) {
    super(bll)
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.addSubscription(this.bll.neighborhoods$.subscribe(res => {
      if (res) {
        this.neighborhoodData = res;
        this.filter();
      }
    }));

    this.loadNeighborhoods()

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canView = config?.includes('neighborhoodView');
      this._canCreate = config?.includes('neighborhoodCreate');
      this._canUpdate = config?.includes('neighborhoodUpdate');
      this._canDelete = config?.includes('neighborhoodDelete');
    });
  }

  private loadNeighborhoods(): void {
    this.bll.loadNeighborhoods();
  }

  viewNeighborhood(neighborhood: Neighborhood): void {
    const data = { neighborhood };
    const dialogRef = this.dialog.open(ViewNeighborhoodComponent, {
      data,
      width: '60rem'
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadNeighborhoods();
      }
    });
  }

  createEditNeighborhood(type: string, neighborhood?: Neighborhood, buildingId?: string): void {
    let width: string
    if (type == 'upload') {
      width = '40rem';
    } else if (neighborhood) {
      width = '70rem';
    } else {
      width = '60rem';
    }
    const data = { type: type, neighborhood: neighborhood, buildingId: buildingId };
    const dialogRef = this.dialog.open(CreateEditNeighborhoodComponent, {
      data,
      width: width
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loadNeighborhoods();
      }
    })
  }

  deleteNeighborhood(neighborhood: Neighborhood): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Neighborhood',
      question: `Are you sure you want to delete neighborhood <strong>${neighborhood.neighborhoodName}<strong>?`,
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
        this.bll.deleteNeighborhood(neighborhood.id);
      });
  }

  filter(): void {
    this.filterData = this.neighborhoodData;
    if (this.searchNeighborhood) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'neighborhoodName', this.searchNeighborhood);
    }
    if (this.searchFloor) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'floorName', this.searchFloor);
    }
    if (this.searchBuilding) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'buildingName', this.searchBuilding);
    }
    if (this.searchMaxOccupancy) {
      this.hasFilter = true;
      this.filterData = this.bll.transform(this.filterData, 'maxAllowableOccupancy', this.searchMaxOccupancy);
    }
    if (!this.searchNeighborhood && !this.searchBuilding && !this.searchFloor && !this.searchMaxOccupancy) {
      this.hasFilter = false;
    }
    this.dataSource = new MatTableDataSource(this.filterData);
    this.dataSource.paginator = this.pager.paginator;
  }

  onSortChange(sort: Sort): void {
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'maxOccupancy' && direction) {
        const x = Number(a.maxAllowableOccupancy);
        const y = Number(b.maxAllowableOccupancy);
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (sort.active == 'building' && direction) {
        const x = a.buildingName.toLowerCase();
        const y = b.buildingName.toLowerCase();
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.neighborhoodName.toLowerCase();
        const y = b.neighborhoodName.toLowerCase();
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
    this.searchNeighborhood = null;
    this.searchFloor = null;
    this.searchBuilding = null;
    this.searchMaxOccupancy = null;
    this.filter();
  }

}

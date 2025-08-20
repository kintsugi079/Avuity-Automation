import { Component, OnInit, ViewChild, ViewChildren } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import moment from 'moment-timezone';
import { Observable } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { WayFinderBll } from './wayfinder.bll';
import { UserData } from './wayfinder.model';

@Component({
  standalone: false,
  selector: 'app-wayfinder',
  templateUrl: './wayfinder.page.html',
  styleUrls: ['./wayfinder.page.scss'],
  providers: [WayFinderBll]
})
export class WayfinderPage extends BasePage implements OnInit {

  @ViewChildren('popover') popover;
  selectedTab: string = 'configure-routes';
  displayedColumns = ['#', 'map', 'logo-image', 'bg-color', 'btn-color', 'font-color', 'search-field', 'reservable', 'capacity', 'amenities', 'area-types', 'actions'];
  dataSource: MatTableDataSource<UserData>;
  location;
  building;
  floor;
  date = moment().format('YYYY-MM-DDTHH:mm:ss');
  startTime = moment().set('hour', 8).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
  endTime = moment().set('hour', 17).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
  isLoading$: Observable<boolean>;
  wayFinders$: Observable<UserData[]>;
  sub;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor(
    public bll: WayFinderBll
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$
    this.bll.getAssets();
  }

  // ngAfterViewInit() {
  //   this.dataSource.paginator = this.paginator;
  //   this.dataSource.sort = this.sort;
  // }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.dataSource.filter = filterValue;
  }

  ngOnDestroy(): void {
    this.bll.allLocations = null
    this.bll.allAssets = null
    this.bll.allBuildings = null
    this.bll.allFloors = null
    this.bll.allowedFloors = null
    this.bll.assets = null
    this.bll.location = null
    this.bll.building = null
    this.bll.floor = null
    this.bll.parentCoor = null
    this.bll.buildingFloor = null
    this.bll.resetVariables()
  }

}

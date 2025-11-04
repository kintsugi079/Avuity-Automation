import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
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

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  selectedTab: string = 'configure-routes';
  displayedColumns = ['#', 'map', 'logo-image', 'bg-color', 'btn-color', 'font-color', 'search-field', 'reservable', 'capacity', 'amenities', 'area-types', 'actions'];
  dataSource: MatTableDataSource<UserData>;
  location;
  building;
  floor;
  date = this.moment().format('YYYY-MM-DDTHH:mm:ss');
  startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
  endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
  isLoading$: Observable<boolean>;
  wayFinders$: Observable<UserData[]>;

  constructor(public bll: WayFinderBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$
    this.bll.getAssets();
  }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.dataSource.filter = filterValue;
  }

  onDestroy(): void {
    this.bll.resetVariables();
    super.onDestroy();
  }

}

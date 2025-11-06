import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { fromEvent } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { AvailabilityDashboardBll } from './availability-dashboard.bll';
import { Group } from './availability-dashboard.model';

@Component({
  standalone: true,
  selector: 'app-availability-dashboard',
  templateUrl: './availability-dashboard.page.html',
  styleUrls: ['./availability-dashboard.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatProgressSpinnerModule,
    MatTableModule,
    NoDataFoundComponent
  ],
  providers: [AvailabilityDashboardBll],
  host: {
    '[style.--diameter]': 'diameterPx',
    '[style.--stroke-width]': 'strokeWidthPx',
    '[style.--font-size]': 'fontSizePx'
  }
})
export class AvailabilityDashboardPage extends BasePage implements OnInit {

  time: string;

  isLoading: boolean;

  readonly exValue: number = 75;

  private reloadInterval: any;

  private timeInterval: any;

  get hasBuilding(): boolean {
    return !!this.bll.buildingName;
  }

  get dataSource(): any[] {
    return this.bll.dataSource;
  }

  get displayedColumns(): string[] {
    return this.bll.columns;
  }

  get strokeWidth(): number {
    return this.isSmallScreen ? 8 : 10;
  }

  get diameter(): number {
    return this.isSmallScreen ? 64 : this.isXScreen ? 96 : this.isXLScreen ? 116 : 136;
  }

  get diameterPx(): string {
    return `${this.diameter}px`;
  }

  get strokeWidthPx(): string {
    return `${this.strokeWidth}px`;
  }

  get fontSizePx(): string {
    return this.isSmallScreen ? '14px' : this.isXLScreen ? '16px' : '18px';
  }

  get isXLScreen(): boolean {
    return this.windowWidth < 1200;
  }

  get isXScreen(): boolean {
    return this.windowWidth < 1024;
  }

  get isSmallScreen(): boolean {
    return this.windowWidth < 920;
  }

  constructor(public bll: AvailabilityDashboardBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.setTime();
    this.timeInterval = setInterval(() => this.setTime(), 1000);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(fromEvent(window, 'resize').subscribe((event: any) => {
      this.windowWidth = event.target.innerWidth;
    }));
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      const id = params['buildingId'];
      this.loadData(id);
    }));
  }

  protected onDestroy(): void {
    if (this.reloadInterval) {
      clearInterval(this.reloadInterval);
    }
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
    }
    super.onDestroy();
  }

  private loadData(id: string): void {
    this.bll.loadData(id);
    if (this.reloadInterval) {
      clearInterval(this.reloadInterval);
    }
    this.reloadInterval = setInterval(() => {
      this.bll.loadData(id);
    }, 1000 * 60 * 15); // interval 15 min
  }

  private setTime(): void {
    const now = Date.now();
    this.time = this.moment(now).format('hh:mm:ss A');
  }

  group(id: string): Group {
    return this.bll.data.groups.find((x: Group) => String(x.AvailabilityGroupId) == id);
  }

  cell(id: string, floorId: string): any {
    return this.bll.data.areas[id][floorId];
  }

  progress(cell: any): number {
    if (cell.isExample) return this.exValue;
    const totalAreaCount: number = cell.totalAreaCount || 0;
    const occupiedAreaCount: number = cell.occupiedAreaCount || 0;
    return totalAreaCount - occupiedAreaCount;
  }

  percentage(cell: any): number {
    if (cell.isExample) return this.exValue;
    const totalAreaCount: number = cell.totalAreaCount || 0;
    return totalAreaCount > 0 ? (this.progress(cell) / totalAreaCount) * 100 : 0;
  }

  spinnerStyle(group: Group): { [key: string]: string } {
    const color = group?.color || 'rgb(92, 142, 232)';
    return { color };
  }

}

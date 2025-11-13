import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { BatteryTypesBll } from './battery-types.bll';
import { BatteryType } from './battery-types.model';
import { EditBatteryTypeDialogComponent } from './edit-battery-type-dialog/edit-battery-type-dialog.component';

@Component({
  standalone: true,
  selector: 'app-battery-types',
  templateUrl: './battery-types.page.html',
  styleUrls: ['./battery-types.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    NoDataFoundComponent,
  ],
  providers: [BatteryTypesBll]
})
export class BatteryTypesPage extends BasePage implements OnInit {

  @ViewChild(MatSort) sort!: MatSort;

  dataSource: MatTableDataSource<BatteryType>;

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  readonly displayedColumns: string[] = [
    'id',
    'name',
    'value',
    'star'
  ];

  get count(): number {
    return this.dataSource?.data?.length || 0;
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

  constructor(
    public bll: BatteryTypesBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.data$.subscribe((data: BatteryType[]) => {
      this.dataSource = new MatTableDataSource(data);
      this.dataSource.sort = this.sort;
    }));
    this.bll.loadBatteryTypes();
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

  createBatteryType(): void {
    const data = { type: {} };
    this.openDialog(data);
  }

  editBatteryType(type: BatteryType): void {
    const obj = copy(type);
    const data = { type: obj };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(EditBatteryTypeDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: BatteryType) => {
        if (!result) {
          return;
        }
        this.bll.loadBatteryTypes();
      });
  }

  presentPopover(event: any, type: BatteryType): void {
    this.stopEvent(event);
    type['isOpen'] = true;
  }

  closePopover(type: BatteryType): void {
    type['isOpen'] = false;
  }

  deleteBatteryType(type: BatteryType): void {
    this.closePopover(type);
    this.bll.deleteBatteryType(type);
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
      } else if (column == 'value' && direction) {
        const x = a.value;
        const y = b.value;
        return direction == 'desc' ? y - x : x - y;
      } else {
        const x = a.BatteryTypeId;
        const y = b.BatteryTypeId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}

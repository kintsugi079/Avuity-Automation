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
import { DirectivesModule } from '../../../../directives/directives.module';
import { copy } from '../../../../utils/copy';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { EditNetworkTypeDialogComponent } from './edit-network-type-dialog/edit-network-type-dialog.component';
import { NetworkTypesBll } from './network-types.bll';
import { NetworkType } from './network-types.model';

@Component({
  standalone: true,
  selector: 'app-network-types',
  templateUrl: './network-types.page.html',
  styleUrls: ['./network-types.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    DirectivesModule,
    NoDataFoundComponent
  ],
  providers: [NetworkTypesBll]
})
export class NetworkTypesPage extends BasePage implements OnInit {

  @ViewChild(MatSort) sort!: MatSort;

  dataSource: MatTableDataSource<NetworkType>;

  isLoading: boolean;

  tooltipSection1: number; // 0/1

  readonly displayedColumns: string[] = [
    'id',
    'name',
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
    public bll: NetworkTypesBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.data$.subscribe((data: NetworkType[]) => {
      this.dataSource = new MatTableDataSource(data);
      this.dataSource.sort = this.sort;
    }));
    this.bll.loadNetworkTypes();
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

  createNetworkType(): void {
    const data = { type: {} };
    this.openDialog(data);
  }

  editNetworkType(type: NetworkType): void {
    const obj = copy(type);
    const data = { type: obj };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(EditNetworkTypeDialogComponent, {
      data,
      width: '520px',
      disableClose: true
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: NetworkType) => {
        if (!result) {
          return;
        }
        this.bll.loadNetworkTypes();
      });
  }

  presentPopover(event: any, type: NetworkType): void {
    this.stopEvent(event);
    type['isOpen'] = true;
  }

  closePopover(type: NetworkType): void {
    type['isOpen'] = false;
  }

  deleteNetworkType(type: NetworkType): void {
    this.closePopover(type);
    this.bll.deleteNetworkType(type);
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'name' && direction) {
        const x = a.networkTypeName;
        const y = b.networkTypeName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.NetworkTypeId;
        const y = b.NetworkTypeId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}

import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { Neighborhood } from '../../model';
import { ViewNeighborhoodBll } from './view-neighborhood.bll';

interface DialogData {
  neighborhood: Neighborhood;
}

@Component({
  standalone: false,
  selector: 'app-view-neighborhood',
  templateUrl: './view-neighborhood.component.html',
  styleUrls: ['./view-neighborhood.component.scss'],
  providers: [ViewNeighborhoodBll]
})
export class ViewNeighborhoodComponent extends BasePage implements OnInit {

  isLoading: boolean;

  neighborhood: Neighborhood;

  groupedAreas: { [floorName: string]: string[] } = {};
  floorNames: string[] = [];

  get neighborhoodData(): Neighborhood {
    return this.data.neighborhood;
  }

  constructor(
    public bll: ViewNeighborhoodBll,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialogRef: MatDialogRef<ViewNeighborhoodComponent>
  ) {
    super();
    this.dialogRef.disableClose = true;
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.neighborhood$.subscribe(res => {
      if (res) {
        this.neighborhood = res[0]
        this.buildGroupedAreas();
      }
    }));
    this.bll.loadNeighborhood(this.neighborhoodData.id)
  }

  private buildGroupedAreas(): void {
    this.groupedAreas = {};
    this.floorNames = [];
    const areasObject: any = this.neighborhood?.areas || {};
    const areaItems: any[] = Object.values(areasObject);
    for (const area of areaItems) {
      if (!area) {
        continue;
      }
      const floorName: string = area.floorName || 'Unknown Floor';
      const areaName: string = area.areaName || '';
      if (!this.groupedAreas[floorName]) {
        this.groupedAreas[floorName] = [];
        this.floorNames.push(floorName);
      }
      if (areaName) {
        this.groupedAreas[floorName].push(areaName);
      }
    }
    for (const floor of Object.keys(this.groupedAreas)) {
      this.groupedAreas[floor].sort((a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }
  }

  onCancel(): void {
    this.dialogRef.close()
  }


}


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
      }
    }));
    this.bll.loadNeighborhood(this.neighborhoodData.id)
  }

  getAreasString() {
    return Object.values(this.neighborhood.areas).join(', ');
  }

  onCancel(): void {
    this.dialogRef.close()
  }


}


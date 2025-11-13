import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BasePage } from '../../../../../commons/base.page';
import { NetworksBll } from '../networks.bll';
import { Network } from '../networks.model';

@Component({
  standalone: false,
  selector: 'app-create-edit-network',
  templateUrl: './create-edit-network.component.html',
  styleUrls: ['./create-edit-network.component.scss'],
  providers: [NetworksBll]
})
export class CreateEditNetworkComponent extends BasePage implements OnInit {

  isLoading: boolean;

  form: FormGroup;

  buildings: { id: string, name: string }[] = [];

  floors: { id: string, name: string }[] = [];

  constructor(
    private dialogRef: MatDialogRef<CreateEditNetworkComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { bll: NetworksBll, item: Network },
    private formBuilder: FormBuilder
  ) {
    super();
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.data.bll.isLoading$.subscribe(res => this.isLoading = res));

    if (this.data.item?.NetworkId) {
      if (this.data.item.FloorId) {
        this.data.item.BuildingId = this.data.bll.assetData.find(item => item.floorId == this.data.item.FloorId).buildingId;
      }
      this.form.patchValue(this.data.item);
      this.changeBuilding();
    }
    this.data.bll.assetData.forEach(ast => {
      if (!this.buildings.find(item => item.id == ast.buildingId)) {
        this.buildings.push({ id: ast.buildingId, name: ast.buildingName });
      }
    });
    this.buildings = this.buildings.sort((a, b) => a.name.localeCompare(b.name));
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      NetworkId: [''],
      BuildingId: [''],
      FloorId: [''],
      otherFloors: [[]],
      NetworkTypeId: [''],
      networkName: ['', Validators.required],
    });
  }

  changeBuilding() {
    this.floors = [];
    this.data.bll.assetData.forEach(ast => {
      if (!this.floors.find(item => item.id == ast.floorId) && ast.buildingId == this.form.value.BuildingId) {
        this.floors.push({ id: ast.floorId, name: ast.floorName });
      }
    });
  }

  createUpdateNetwork(): void {
    this.data.bll.createUpdateNetwork(this.form.value, this.dialogRef);
  }

  onCancel(): void {
    this.dialogRef.close()
  }
}

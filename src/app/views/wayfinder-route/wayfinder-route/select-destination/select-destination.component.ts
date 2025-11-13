import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { FilterPipeModule } from '../../../../pipes/filter/filter.pipe.module';
import { DeviceService } from '../../../../services/device/device.service';
import { WayFinderRouteBll } from './../wayfinder-route.bll';

@Component({
  standalone: true,
  selector: 'app-select-destination',
  templateUrl: './select-destination.component.html',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule,
    FilterPipeModule
  ]
})
export class SelectDestinationComponent implements OnInit {

  @Input() buildingId: number;
  @Input() buildingName: number;
  @Input() floorId: string;
  @Input() bll: WayFinderRouteBll;

  areas$: Observable<[]>;
  isLoading$: Observable<boolean>;
  isAreaLoading$: Observable<boolean>;
  showPreference: boolean = false
  selectedPreference = 'elevator';
  searchTerm = '';
  selectedOption: any;
  allFloors;
  area;
  floor;
  selectedFloorText;
  areaFloorName;
  isMobileDevice: boolean;
  searchText;
  form!: FormGroup;

  constructor(
    private device: DeviceService,
    private formBuilder: FormBuilder,
    private modalController: ModalController
  ) {
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.areas$ = this.bll.allAreas$;
    this.isLoading$ = this.bll.isLoading$;
    this.isAreaLoading$ = this.bll.isAreaLoading$;
    this.bll.getAreas(this.buildingId);
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      searchText: ['']
    });
  }

  onAreaChanged(area) {
    this.area = area;
    this.areaFloorName = area.floorName;
    if (this.floorId != area.FloorId) {
      this.showPreference = true;
    } else {
      this.showPreference = false;
    }
  }

  closeModal(sendData) {
    if (sendData) {
      if (this.showPreference) {
        this.modalController.dismiss({ areaId: this.area.AreaId, areaName: this.area.areaName, preference: this.selectedPreference, floorId: this.floorId });
      } else {
        this.modalController.dismiss({ areaId: this.area.AreaId, areaName: this.area.areaName, floorId: this.floorId });
      }
    } else {
      this.modalController.dismiss();
    }
  }

}

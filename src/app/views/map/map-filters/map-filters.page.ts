import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BasePage } from '../../../commons/base.page';
import { MapBll } from './../map.bll';
import { Amenity, AreaType, Neighborhood } from './../map.model';

@Component({
  standalone: true,
  selector: 'app-map-filters',
  templateUrl: './map-filters.page.html',
  imports: [
    CommonModule,
    IonicModule,
    TranslateModule
  ]
})
export class MapFiltersPage extends BasePage implements OnInit, AfterViewInit {

  @Input() selectedFilter: string;

  @Input() floorId: number;

  @Input() selectedCapacity: string;

  @Input() selectedNeighborhoods: Neighborhood[];

  @Input() selectedAmenities: Amenity[];

  @Input() selectedAreaTypes: AreaType[];

  @Input() bll: MapBll;

  isCapacitySelected: boolean = false;

  isNeighborhoodSelected: boolean = false;

  isAreaTypeSelected: boolean = false;

  isAmenitySelected: boolean = false;

  capacities: string[] = [
    '1-2',
    '3-4',
    '5-8',
    '9-15',
    '16+'
  ];

  constructor(private modalController: ModalController) {
    super();
  }

  ngOnInit(): void {
    this.selectedAmenities = this.selectedAmenities ? this.selectedAmenities : [];
    this.selectedAreaTypes = this.selectedAreaTypes ? this.selectedAreaTypes : [];
    this.selectedNeighborhoods = this.selectedNeighborhoods ? this.selectedNeighborhoods : [];
    this.checkFilterStatus();
  }

  ngAfterViewInit(): void {
    this.setPreSelectedValues();
  }

  private checkFilterStatus(): void {
    if (this.selectedAmenities?.length > 0) {
      this.isAmenitySelected = true;
    }
    if (this.selectedAreaTypes?.length > 0) {
      this.isAreaTypeSelected = true;
    }
    if (this.selectedNeighborhoods?.length > 0) {
      this.isNeighborhoodSelected = true;
    }
    if (this.selectedCapacity) {
      this.isCapacitySelected = true;
    }
  }

  private setPreSelectedValues(): void {
    if (this.selectedFilter == 'neighborhood') {
      if (this.selectedNeighborhoods?.length > 0) {
        this.selectedNeighborhoods.forEach((n) => {
          document.getElementById(n.Id.toString()).style.background = 'var(--primary)';
        });
      } else {
        this.selectedNeighborhoods = [];
      }
    } else if (this.selectedFilter == 'amenities') {
      if (this.selectedAmenities?.length > 0) {
        this.selectedAmenities.forEach((am) => {
          document.getElementById(am.AmenityId.toString()).style.background = 'var(--primary)';
        });
      } else {
        this.selectedAmenities = [];
      }
    } else if (this.selectedFilter == 'areaType') {
      if (this.selectedAreaTypes?.length > 0) {
        this.selectedAreaTypes.forEach((ar) => {
          document.getElementById(ar.AreaTypeId.toString()).style.background = 'var(--primary)';
        });
      } else {
        this.selectedAreaTypes = [];
      }
    } else if (this.selectedFilter == 'capacity') {
      if (this.selectedCapacity) {
        document.getElementById(this.selectedCapacity).style.background = 'var(--primary)';
      } else {
        this.selectedCapacity = null;
      }
    }
  }

  onCapacitySelect(capacity: any): void {
    document.getElementById(capacity).style.background = 'var(--primary)';
    this.selectedCapacity = capacity;
    this.isCapacitySelected = true;
    this.capacities.forEach((c) => {
      if (c !== capacity) {
        document.getElementById(c).style.background = 'inherit';
      }
    });
  }

  onNeighborhoodSelect(neighborhood: Neighborhood): void {
    if (!this.checkSelectedNeighborhood(neighborhood)) {
      this.isNeighborhoodSelected = true;
      this.selectedNeighborhoods.push(neighborhood);
      document.getElementById(neighborhood.Id.toString()).style.background = 'var(--primary)';
    } else {
      this.selectedNeighborhoods.forEach((n, i) => {
        if (n.Id == neighborhood.Id) {
          this.selectedNeighborhoods.splice(i, 1);
          document.getElementById(neighborhood.Id.toString()).style.background = 'inherit';
        }
      });
      if (this.selectedNeighborhoods.length == 0) {
        this.isNeighborhoodSelected = false;
      }
    }
  }

  onAmenitySelect(amenity: Amenity): void {
    if (!this.checkSelectedAmenities(amenity)) {
      this.isAmenitySelected = true;
      this.selectedAmenities.push(amenity);
      document.getElementById(amenity.AmenityId.toString()).style.background = 'var(--primary)';
    } else {
      this.selectedAmenities.forEach((am, i) => {
        if (am.AmenityId == amenity.AmenityId) {
          this.selectedAmenities.splice(i, 1);
          document.getElementById(amenity.AmenityId.toString()).style.background = 'inherit';
        }
      });
      if (this.selectedAmenities.length == 0) {
        this.isAmenitySelected = false;
      }
    }
  }

  onAreaTypeSelect(areaType: AreaType): void {
    if (!this.checkSelectedAreaTypes(areaType)) {
      this.isAreaTypeSelected = true;
      this.selectedAreaTypes.push(areaType);
      document.getElementById(areaType.AreaTypeId.toString()).style.background = 'var(--primary)';
    } else {
      this.selectedAreaTypes.forEach((ar, i) => {
        if (ar.AreaTypeId == areaType.AreaTypeId) {
          this.selectedAreaTypes.splice(i, 1);
          document.getElementById(areaType.AreaTypeId.toString()).style.background = 'inherit';
        }
      });
      if (this.selectedAreaTypes.length == 0) {
        this.isAreaTypeSelected = false;
      }
    }
  }

  checkSelectedCapacities(capacity: string): boolean {
    let isExist: boolean = false;
    if (this.selectedCapacity == capacity) {
      isExist = true;
    }
    return isExist;
  }

  checkSelectedNeighborhood(neighborhood: Neighborhood): boolean {
    let isExist: boolean = false;
    if (this.selectedNeighborhoods?.length > 0)
      this.selectedNeighborhoods.forEach((n) => {
        if (n.Id == neighborhood.Id) {
          isExist = true;
        }
      });
    return isExist;
  }

  checkSelectedAmenities(amenity: Amenity): boolean {
    let isExist: boolean = false;
    if (this.selectedAmenities?.length > 0)
      this.selectedAmenities.forEach((am) => {
        if (am.AmenityId == amenity.AmenityId) {
          isExist = true;
        }
      });
    return isExist;
  }

  checkSelectedAreaTypes(areaType: AreaType): boolean {
    let isExist: boolean = false;
    if (this.selectedAreaTypes?.length > 0)
      this.selectedAreaTypes.forEach((ar) => {
        if (ar.AreaTypeId == areaType.AreaTypeId) {
          isExist = true;
        }
      });
    return isExist;
  }

  applyFilter(): void {
    if (this.selectedFilter == 'capacity') {
      this.modalController.dismiss(this.selectedCapacity);
    }
    if (this.selectedFilter == 'neighborhood') {
      this.modalController.dismiss(this.selectedNeighborhoods);
    }
    if (this.selectedFilter == 'amenities') {
      this.modalController.dismiss(this.selectedAmenities);
    }
    if (this.selectedFilter == 'areaType') {
      this.modalController.dismiss(this.selectedAreaTypes);
    }
  }

  clearFilter(): void {
    this.isCapacitySelected = false;
    this.modalController.dismiss(null);
  }

}

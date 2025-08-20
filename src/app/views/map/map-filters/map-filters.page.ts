import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { MapBll } from './../map.bll';
import { Amenity, AreaType, Neighborhood } from './../map.model';
import { MapFiltersBll } from './map-filters.bll';

@Component({
  standalone: false,
  selector: 'app-booking-popup',
  templateUrl: './map-filters.page.html',
  styleUrls: ['./map-filters.page.scss'],
  providers: [MapFiltersBll]
})
export class MapFiltersPage implements OnInit, OnDestroy {

  @Input() selectedFilter: string;
  @Input() floorId: number;
  @Input() selectedCapacity: string;
  @Input() selectedNeighborhoods: Neighborhood[];
  @Input() selectedAmenities: Amenity[];
  @Input() selectedAreaTypes: AreaType[];
  @Input() bll: MapBll;

  isFiltersLoading$: Observable<boolean>;
  amenities$: Observable<Amenity[]>;
  areaTypes$: Observable<AreaType[]>;
  neighborhoods$: Observable<Neighborhood[]>;

  isCapacitySelected: boolean = false;
  isNeighborhoodSelected: boolean = false;
  isAreaTypeSelected: boolean = false;
  isAmenitySelected: boolean = false;

  sub: Subscription;

  capacities: string[] = [
    '1-2',
    '3-4',
    '5-8',
    '9-15',
    '16+'
  ];

  constructor(private modalController: ModalController) { }

  ngOnInit(): void {
    this.isFiltersLoading$ = this.bll.isFiltersLoading$;
    this.amenities$ = this.bll.amenities$;
    this.areaTypes$ = this.bll.areaTypes$;
    this.neighborhoods$ = this.bll.neighborhoods$;
    this.selectedAmenities = this.selectedAmenities ? this.selectedAmenities : [];
    this.selectedAreaTypes = this.selectedAreaTypes ? this.selectedAreaTypes : [];
    this.selectedNeighborhoods = this.selectedNeighborhoods ? this.selectedNeighborhoods : [];
    this.bll.getAmenitiesAreatypes(this.floorId);
    this.checkFilterStatus();
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  checkFilterStatus(): void {
    if (this.selectedAmenities.length > 0) this.isAmenitySelected = true;
    if (this.selectedAreaTypes.length > 0) this.isAreaTypeSelected = true;
    if (this.selectedNeighborhoods.length > 0) this.isNeighborhoodSelected = true;
    if (this.selectedCapacity) this.isCapacitySelected = true;
  }

  ionViewDidEnter() {
    this.sub = this.bll.isFiltersLoading$.subscribe((loading) => {
      if (!loading) {
        this.setPreSelectedValues();
      }
    })
  }

  setPreSelectedValues() {
    if (this.selectedFilter === 'neighborhood') {
      if (this.selectedNeighborhoods && this.selectedNeighborhoods.length > 0) {
        this.selectedNeighborhoods.forEach((n) => {
          const to = setTimeout(() => {
            document.getElementById(n.Id.toString()).style.background = "var(--primary)";
            clearTimeout(to);
          }, 300);
        })
      } else this.selectedNeighborhoods = []
    }
    else if (this.selectedFilter === 'amenities') {
      if (this.selectedAmenities && this.selectedAmenities.length > 0) {
        this.selectedAmenities.forEach((am) => {
          const to = setTimeout(() => {
            document.getElementById(am.AmenityId.toString()).style.background = "var(--primary)";
            clearTimeout(to);
          }, 300);
        })
      } else this.selectedAmenities = []

    }
    else if (this.selectedFilter === 'areaType') {
      if (this.selectedAreaTypes && this.selectedAreaTypes.length > 0) {
        this.selectedAreaTypes.forEach((ar) => {
          const to = setTimeout(() => {
            document.getElementById(ar.AreaTypeId.toString()).style.background = "var(--primary)";
            clearTimeout(to);
          }, 300);
        })
      } else this.selectedAreaTypes = []

    }
    else if (this.selectedFilter === 'capacity') {
      if (this.selectedCapacity) {
        const to = setTimeout(() => {
          document.getElementById(this.selectedCapacity).style.background = "var(--primary)";
          clearTimeout(to);
        }, 300);
      } else {
        this.selectedCapacity = null;
      }
    }
  }

  onCapacitySelect(capacity) {
    document.getElementById(capacity).style.background = "var(--primary)";
    this.selectedCapacity = capacity;
    this.isCapacitySelected = true;
    this.capacities.forEach((c) => {
      if (c !== capacity) {
        document.getElementById(c).style.background = "inherit";
      }
    })
  }

  onNeighborhoodSelect(neighborhood: Neighborhood) {
    if (!this.checkSelectedNeighborhood(neighborhood)) {
      this.isNeighborhoodSelected = true;
      this.selectedNeighborhoods.push(neighborhood);
      document.getElementById(neighborhood.Id.toString()).style.background = "var(--primary)";
    } else {
      this.selectedNeighborhoods.forEach((n, i) => {
        if (n.Id === neighborhood.Id) {
          this.selectedNeighborhoods.splice(i, 1);
          document.getElementById(neighborhood.Id.toString()).style.background = "inherit";
        }
      })
      if (this.selectedNeighborhoods.length == 0)
        this.isNeighborhoodSelected = false;
    }
  }

  onAmenitySelect(amenity: Amenity) {
    if (!this.checkSelectedAmenities(amenity)) {
      this.isAmenitySelected = true;
      this.selectedAmenities.push(amenity);
      document.getElementById(amenity.AmenityId.toString()).style.background = "var(--primary)";
    } else {
      this.selectedAmenities.forEach((am, i) => {
        if (am.AmenityId === amenity.AmenityId) {
          this.selectedAmenities.splice(i, 1);
          document.getElementById(amenity.AmenityId.toString()).style.background = "inherit";
        }
      })
      if (this.selectedAmenities.length == 0)
        this.isAmenitySelected = false;
    }
  }

  onAreaTypeSelect(areaType: AreaType) {
    if (!this.checkSelectedAreaTypes(areaType)) {
      this.isAreaTypeSelected = true;
      this.selectedAreaTypes.push(areaType)
      document.getElementById(areaType.AreaTypeId.toString()).style.background = "var(--primary)";
    } else {
      this.selectedAreaTypes.forEach((ar, i) => {
        if (ar.AreaTypeId === areaType.AreaTypeId) {
          this.selectedAreaTypes.splice(i, 1);
          document.getElementById(areaType.AreaTypeId.toString()).style.background = "inherit";
        }
      });
      if (this.selectedAreaTypes.length == 0)
        this.isAreaTypeSelected = false;
    }
  }

  checkSelectedCapacities(capacity: string) {
    let isExist: boolean = false;
    if (this.selectedCapacity === capacity)
      isExist = true;
    return isExist;
  }

  checkSelectedNeighborhood(neighborhood: Neighborhood) {
    let isExist: boolean = false;
    if (this.selectedNeighborhoods && this.selectedNeighborhoods.length > 0)
      this.selectedNeighborhoods.forEach((n) => {
        if (n.Id === neighborhood.Id) {
          isExist = true;
        }
      })
    return isExist
  }

  checkSelectedAmenities(amenity: Amenity) {
    let isExist: boolean = false;
    if (this.selectedAmenities && this.selectedAmenities.length > 0)
      this.selectedAmenities.forEach((am) => {
        if (am.AmenityId === amenity.AmenityId) {
          isExist = true;
        }
      })
    return isExist
  }

  checkSelectedAreaTypes(areaType: AreaType) {
    let isExist: boolean = false;
    if (this.selectedAreaTypes && this.selectedAreaTypes.length > 0)
      this.selectedAreaTypes.forEach((ar) => {
        if (ar.AreaTypeId === areaType.AreaTypeId) {
          isExist = true;
        }
      })
    return isExist
  }

  applyFilter() {
    if (this.selectedFilter === 'capacity')
      this.modalController.dismiss(this.selectedCapacity);
    if (this.selectedFilter === 'neighborhood')
      this.modalController.dismiss(this.selectedNeighborhoods);
    if (this.selectedFilter === 'amenities')
      this.modalController.dismiss(this.selectedAmenities);
    if (this.selectedFilter === 'areaType')
      this.modalController.dismiss(this.selectedAreaTypes);
  }

  clearFilter() {
    this.isCapacitySelected = false;
    this.modalController.dismiss(null)
  }

}

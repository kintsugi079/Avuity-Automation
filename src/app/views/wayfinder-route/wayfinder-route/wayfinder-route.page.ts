import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTabGroup } from '@angular/material/tabs';
import { ActivatedRoute } from '@angular/router';
import { Platform } from '@ionic/angular';
import moment from 'moment';
import { Observable } from 'rxjs';
import { StorageService } from '../../../services/storage/storage.service';
import { getOrganization } from '../../../utils/utils';
import { WayFinderRouteBll } from './wayfinder-route.bll';
import { area, building, floor, location } from './wayfinder-route.model';

import 'ol/ol.css';

@Component({
  standalone: false,
  selector: 'app-wayfinder-route',
  templateUrl: './wayfinder-route.page.html',
  styleUrls: ['./wayfinder-route.page.scss'],
  providers: [WayFinderRouteBll]
})
export class WayfinderRoutePage {

  @ViewChild(MatTabGroup) mtGroup: MatTabGroup;
  @ViewChild('search') search: any;
  isLoading$: Observable<boolean>;
  location$: Observable<location>;
  building$: Observable<building>;
  floor$: Observable<floor>;
  areas$: Observable<area[]>;
  isAreaLoading$: Observable<boolean>;

  isMobileDevice
  entryId
  organization
  isDrawerOpen = false
  interval
  currentDateTime
  form!: FormGroup;

  constructor(
    public bll: WayFinderRouteBll,
    private route: ActivatedRoute,
    private storage: StorageService,
    private formBuilder: FormBuilder,
    private platform: Platform
  ) {
    this.platform.ready().then(() => {
      if (platform.width() >= 600 && platform.height() >= 800) {
        this.isMobileDevice = false
      } else {
        this.isMobileDevice = true
      }
    });
    this.createForm()
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      searchText: ['']
    });
  }

  ionViewDidEnter() {
    this.areas$ = this.bll.areas$;
    this.isAreaLoading$ = this.bll.isAreaLoading$;
    this.isLoading$ = this.bll.isLoading$;
    this.location$ = this.bll.location$;
    this.building$ = this.bll.building$;
    this.floor$ = this.bll.floor$;
    this.bll.clearData();
    this.entryId = +this.route.snapshot.paramMap.get("entry");
    if (!this.entryId) this.entryId = history.state.entryId;
    this.organization = this.route.snapshot.paramMap.get("organization");
    if (this.organization) {
      this.storage.setOrganization(this.organization).then(() => {
        if (this.entryId && this.entryId !== -1) {
          this.bll.getBuildingFloor(this.entryId)
        }
      })
    } else {
      this.storage.getOrganization().then((org) => {
        if (org) {
          if (this.entryId && this.entryId !== -1) {
            this.bll.getBuildingFloor(this.entryId);
          }
        } else {
          const orgz = getOrganization();
          this.storage.setOrganization(orgz).then(() => {
            if (this.entryId && this.entryId !== -1) {
              this.bll.getBuildingFloor(this.entryId);
            }
          });
        }
      })
    }

    this.currentDateTime = moment().format('MMM DD, YYYY, h:mm A');
    if (!this.isMobileDevice) {
      this.interval = setInterval(() => {
        this.currentDateTime = moment().format('MMM DD, YYYY, h:mm A');
        this.bll.getOccupancyLayers().then(() => {
          if (this.bll.destinationAreaId) {
            this.bll.drawShortestRoute({ data: { areaId: this.bll.destinationAreaId, areaName: this.bll.destinationAreaName, floorId: this.bll.floorId } })
          } else
            this.bll.getEntryPoint(this.entryId)
        })
      }, 60 * 1000);
    }
  }

  toggleMatDrawer(drawer) {
    if (!this.isDrawerOpen) { drawer.toggle(); };
    this.search.setFocus();
    this.isDrawerOpen = true;
  }

  closeDrawer(drawer) {
    this.isDrawerOpen = false;
    drawer.close();
  }


  toggleFilterDrawer(drawerLeft) {
    if (!this.isDrawerOpen) { drawerLeft.toggle(); };
    this.isDrawerOpen = true;
  }

  closeFilterDrawer(drawerLeft) {
    this.isDrawerOpen = false;
    drawerLeft.close();
  }

  selectArea(area, drawer) {
    this.bll.changeDestination({ data: { areaName: area.areaName, areaId: area.AreaId.toString() } })
    this.closeDrawer(drawer)
  }

  ionViewDidLeave() {
    this.bll.clearData()
    this.bll.removeMap()
    if (!this.isMobileDevice)
      clearInterval(this.interval);
  }

  getQRCode(): string {
    const url = `https://chart.scrippter.com/chart?chs=100x100&cht=qr&chl=${encodeURIComponent(location.href)}`;
    return url;
  }


}

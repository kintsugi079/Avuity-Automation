import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { MatTabGroup } from '@angular/material/tabs';
import { ActivatedRoute } from '@angular/router';
import { IonicModule, Platform } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { getOrganization } from '../../../utils/utils';
import { MatSingleSelectComponent } from '../../shared/fields/material/single-select/single-select.component';
import { WayFinderRouteBll } from './wayfinder-route.bll';
import { area, building, floor, location } from './wayfinder-route.model';

@Component({
  standalone: true,
  selector: 'app-wayfinder-route',
  templateUrl: './wayfinder-route.page.html',
  styleUrls: ['./wayfinder-route.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatSidenavModule,
    MatSingleSelectComponent,
    TranslateModule,
    FilterPipeModule
  ],
  providers: [WayFinderRouteBll]
})
export class WayfinderRoutePage extends BasePage {

  @ViewChild(MatTabGroup) mtGroup: MatTabGroup;
  @ViewChild('search') search: any;

  isLoading$: Observable<boolean>;
  location$: Observable<location>;
  building$: Observable<building>;
  floor$: Observable<floor>;
  areas$: Observable<area[]>;
  isAreaLoading$: Observable<boolean>;

  isMobileDevice: boolean;
  isDrawerOpen = false;
  interval;
  currentDateTime;
  form!: FormGroup;

  constructor(
    private platform: Platform,
    public bll: WayFinderRouteBll,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder
  ) {
    super(bll);
    this.platform.ready().then(() => {
      if (platform.width() >= 600 && platform.height() >= 800) {
        this.isMobileDevice = false;
      } else {
        this.isMobileDevice = true;
      }
    });
    this.createForm();
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      searchText: ['']
    });
  }

  ionViewDidEnter(): void {
    this.areas$ = this.bll.areas$;
    this.isAreaLoading$ = this.bll.isAreaLoading$;
    this.isLoading$ = this.bll.isLoading$;
    this.location$ = this.bll.location$;
    this.building$ = this.bll.building$;
    this.floor$ = this.bll.floor$;
    this.bll.clearData();

    let entryId = +this.route.snapshot.paramMap.get('entry');
    if (!entryId) {
      entryId = history.state.entryId;
    }
    const hasEntryId: boolean = entryId && entryId != -1;
    const organization = this.route.snapshot.paramMap.get('organization');
    if (organization) {
      this.bll.storage.setOrganization(organization).then(() => {
        if (hasEntryId) {
          this.bll.getBuildingFloor(entryId);
        }
      })
    } else {
      this.bll.storage.getOrganization().then((org) => {
        if (org) {
          if (hasEntryId) {
            this.bll.getBuildingFloor(entryId);
          }
        } else {
          const orgz: string = getOrganization();
          this.bll.storage.setOrganization(orgz).then(() => {
            if (hasEntryId) {
              this.bll.getBuildingFloor(entryId);
            }
          });
        }
      })
    }
    this.setupRefresh(entryId);
  }

  ionViewDidLeave(): void {
    this.bll.clearData();
    this.bll.removeMap();
    if (!this.isMobileDevice) {
      clearInterval(this.interval);
      delete this.interval;
    }
  }

  private setupRefresh(entryId: any): void {
    this.currentDateTime = this.moment().format('MMM DD, YYYY, h:mm A');
    if (!this.isMobileDevice) {
      this.interval = setInterval(() => {
        this.currentDateTime = this.moment().format('MMM DD, YYYY, h:mm A');
        this.bll.getOccupancyLayers().then(() => {
          if (this.bll.destinationAreaId) {
            this.bll.drawShortestRoute({ data: { areaId: this.bll.destinationAreaId, areaName: this.bll.destinationAreaName, floorId: this.bll.floorId } })
          } else {
            this.bll.getEntryPoint(entryId);
          }
        })
      }, 60 * 1000);
    }
  }

  toggleMatDrawer(drawer: MatDrawer): void {
    if (!this.isDrawerOpen) {
      drawer.toggle();
    };
    this.search.setFocus();
    this.isDrawerOpen = true;
  }

  closeDrawer(drawer: MatDrawer) {
    this.isDrawerOpen = false;
    drawer.close();
  }

  // toggleFilterDrawer(drawerLeft) {
  //   if (!this.isDrawerOpen) { drawerLeft.toggle(); };
  //   this.isDrawerOpen = true;
  // }

  // closeFilterDrawer(drawerLeft) {
  //   this.isDrawerOpen = false;
  //   drawerLeft.close();
  // }

  selectArea(area, drawer) {
    this.bll.changeDestination({ data: { areaName: area.areaName, areaId: area.AreaId.toString() } })
    this.closeDrawer(drawer);
  }

  getQRCode(): string {
    const url = `https://chart.scrippter.com/chart?chs=100x100&cht=qr&chl=${encodeURIComponent(location.href)}`;
    return url;
  }

}

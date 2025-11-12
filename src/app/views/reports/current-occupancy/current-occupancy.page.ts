import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { BaseReport } from '../base.report';
import { CurrentOccupancyBll } from './current-occupancy.bll';

@Component({
  standalone: true,
  selector: 'app-current-occupancy',
  templateUrl: './current-occupancy.page.html',
  styleUrls: ['./current-occupancy.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatTooltipModule,
    MatSingleSelectComponent
  ],
  providers: [CurrentOccupancyBll]
})
export class CurrentOccupancyPage extends BaseReport implements OnInit {

  isLoading: boolean;

  form: FormGroup;

  floorId: string = '';

  tooltipOccupancy: boolean = false;

  private fullscreenStatus: boolean = false;

  private refreshMap: any;

  adminAccess: boolean = false;

  get isOperationRunning(): boolean {
    return this.isLoading || this.bll.busy || this.bll.isOccupancyLoading;
  }

  get isSearching(): boolean {
    return this.bll.busy && !this.bll.isOccupancyLoading;
  }

  constructor(
    public bll: CurrentOccupancyBll,
    private formBuilder: FormBuilder
  ) {
    super(bll);
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      this.floorId = params.floorId;
      this.autoSearch();
    }));
    this.addSubscription(this.bll.assetsLoaded$.subscribe(() => {
      this.autoSearch();
    }));
    this.bll.getAssets();
    this.addFullScreenEventListeners();
    this.setupForAutoRefresh();

    // Check admin access
    this.bll.storage.getUser().then(user => {
      if (user && user.adminAccess) {
        this.adminAccess = true;
      }
    });

  }

  protected onDestroy(): void {
    if (this.refreshMap) {
      clearInterval(this.refreshMap);
    }
    super.onDestroy();
  }

  private createForm(): void {
    const form = this.formBuilder.group({
      locationId: [{ value: '' }],
      buildingId: [{ value: '' }],
      floorId: [{ value: '' }],
      uatMode: [false]
    });
    this.form = form;
    this.bll.setForm(this.form);
  }

  private autoSearch(): void {
    if (!this.floorId || !this.bll.allFloors) {
      return;
    }
    const floor = this.bll.allFloors.find(x => x.floorId == this.floorId);
    if (!floor) {
      return;
    }
    // Set form controls and invoke BLL handlers to ensure assets and internal state are updated
    this.form.controls['locationId'].setValue(floor.locationId);
    this.bll.onLocationChanged({ detail: { value: floor.locationId } } as any);
    const t1 = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(t1);
      this.form.controls['buildingId'].setValue(floor.buildingId);
      this.bll.onBuildingChanged({ detail: { value: floor.buildingId } } as any);
    }, 500);
    const t2 = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(t2);
      this.form.controls['floorId'].setValue(floor.floorId);
      this.bll.onFloorChanged({ detail: { value: floor.floorId } } as any);
      this.bll.onSearch();
    }, 1000);
  }

  private setupForAutoRefresh(): void {
    this.refreshMap = setInterval(() => {
      if (this.isDestroyed) {
        return;
      }
      this.bll.refreshMap();
    }, 1000 * 60); // 1 minute
  }

  private addFullScreenEventListeners(): void {
    document.addEventListener('fullscreenchange', () => {
      const docWithBrowsersExitFunctions = document as Document & {
        webkitIsFullScreen;
        mozFullScreen;
        msFullscreenElement;
      };
      if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
        this.fullscreenStatus = false;
      }
    });
    document.addEventListener('webkitfullscreenchange', () => {
      const docWithBrowsersExitFunctions = document as Document & {
        webkitIsFullScreen;
        mozFullScreen;
        msFullscreenElement;
      };
      if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
        this.fullscreenStatus = false;
      }
    });
    document.addEventListener('mozfullscreenchange', () => {
      const docWithBrowsersExitFunctions = document as Document & {
        webkitIsFullScreen;
        mozFullScreen;
        msFullscreenElement;
      };
      if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
        this.fullscreenStatus = false;
      }
    });
    document.addEventListener('MSFullscreenChange', () => {
      const docWithBrowsersExitFunctions = document as Document & {
        webkitIsFullScreen;
        mozFullScreen;
        msFullscreenElement;
      };
      if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
        this.fullscreenStatus = false;
      }
    });
  }

  toggleFullScreen(): void {
    const fullScreenDiv = document.getElementById('current-occ-div');
    const docElmWithBrowsersFullScreenFunctions = fullScreenDiv as HTMLElement & {
      mozRequestFullScreen(): Promise<void>;
      webkitRequestFullscreen(): Promise<void>;
      msRequestFullscreen(): Promise<void>;
    };
    if (!this.fullscreenStatus) {
      this.fullscreenStatus = true;
      if (fullScreenDiv.requestFullscreen) {
        fullScreenDiv.requestFullscreen();
      }
      else if (docElmWithBrowsersFullScreenFunctions.msRequestFullscreen) {
        docElmWithBrowsersFullScreenFunctions.msRequestFullscreen();
      } else if (docElmWithBrowsersFullScreenFunctions.mozRequestFullScreen) {
        docElmWithBrowsersFullScreenFunctions.mozRequestFullScreen();
      } else if (docElmWithBrowsersFullScreenFunctions.webkitRequestFullscreen) {
        docElmWithBrowsersFullScreenFunctions.webkitRequestFullscreen();
      }
      //fullScreenDiv.style.display = 'block';
      this.fullscreenStatus = true;
    } else if (this.fullscreenStatus) {
      this.fullscreenStatus = false;
      const docWithBrowsersExitFunctions = document as Document & {
        mozCancelFullScreen(): Promise<void>;
        webkitExitFullscreen(): Promise<void>;
        msExitFullscreen(): Promise<void>;
      };
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (docWithBrowsersExitFunctions.mozCancelFullScreen) { /* Firefox */
        docWithBrowsersExitFunctions.mozCancelFullScreen();
      } else if (docWithBrowsersExitFunctions.webkitExitFullscreen) { /* Chrome, Safari and Opera */
        docWithBrowsersExitFunctions.webkitExitFullscreen();
      } else if (docWithBrowsersExitFunctions.msExitFullscreen) { /* IE/Edge */
        docWithBrowsersExitFunctions.msExitFullscreen();
      }
    }
  }

  mouseleave(): void {
    this.tooltipOccupancy = false;
  }

  mouseover(): void {
    this.tooltipOccupancy = true;
  }

}

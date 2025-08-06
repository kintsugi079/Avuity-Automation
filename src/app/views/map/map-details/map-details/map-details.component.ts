import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ModalController, PopoverController } from '@ionic/angular';
import { debounceTime, finalize, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { Time, timeValues } from '../../../../commons/time-picker';
import { ApiService } from '../../../../services/api/api.service';
import { DeviceService } from '../../../../services/device/device.service';
import { DayMonthTranslateService } from '../../../../services/i18n/day-month-translate.service';
import { StorageService } from '../../../../services/storage/storage.service';
import { DatePickerPage } from '../../../../views/modals/date-picker/date-picker.page';
import { MapBll } from '../../map.bll';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-map-details',
  templateUrl: './map-details.component.html',
  styleUrls: ['./map-details.component.scss']
})
export class MapDetailsComponent extends BasePage implements OnInit {

  @Input() fromNavigation: boolean;

  @Input() startTime: string;

  @Input() endTime: string;

  @Input() date: any;

  @Input() mapBll?: MapBll;

  isLoading: boolean;

  isOrgsLoading: boolean;

  isRestrictionsLoading: boolean;

  isDatesLoading: boolean;

  assets: any;

  timeError: boolean;

  organizers: any[] = [];

  form: FormGroup;

  readonly fieldStyles: { [key: string]: string } = {
    'border': 'none !important',
    'padding': '0 !important',
    'height': '46px !important',
    'font-size': '17px !important'
  };

  private isOrganizer: boolean;

  private sTime: any;

  private eTime: any;

  private isMobileDevice: boolean;

  readonly timeValues: Time[] = timeValues;

  private allowedFloors: any[];

  private datePickerData: any;

  private timeZone: any;

  private allBuildings: any[];

  private allFloors: any[];

  private allLocations: any[];

  private allAssets: any;

  private buildingSelected: any;

  private bookingStartTime: string = '08:00 AM';

  private bookingEndTime: string = '05:00 PM';

  private organizer: any;

  get location(): string {
    return this.getControl('location').value;
  }

  get building(): string {
    return this.getControl('building').value;
  }

  get floor(): string {
    return this.getControl('floor').value;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isOrgsLoading || this.isRestrictionsLoading;
  }

  constructor(
    private api: ApiService,
    private device: DeviceService,
    private modalController: ModalController,
    private storage: StorageService,
    private formBuilder: FormBuilder,
    private popoverController: PopoverController,
    public dmts: DayMonthTranslateService
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
    await this.storage.getUser().then((user: any) => {
      this.organizer = {
        username: user.username,
        UserId: user.UserId,
        email: user.email
      };
      this.organizers.push(this.organizer);
    });

    if (this.fromNavigation) {
      await this.storage.getAccessRole().then((accessRole: any) => {
        if (accessRole.BOOKING?.includes('manageUserBooking')) {
          this.isOrganizer = true;
        }
      });
    }

    if (this.isOrganizer) {
      const control = new FormControl(this.organizer?.UserId, [Validators.required]);
      this.form.addControl('organizer', control);
      // this.loadOrganizers();
      this.addSubscription(control.valueChanges
        .pipe(debounceTime(200))
        .subscribe((value: any) => {
          this.onOrganizerSearch(value);
        }));
    }

    this.date = this.moment(this.date).format('YYYY-MM-DD');
    this.sTime = this.startTime ? this.moment(this.startTime).format('hh:mm A') : this.moment().set('hour', 8).set('minute', 0).format('hh:mm A');
    this.eTime = this.endTime ? this.moment(this.endTime).format('hh:mm A') : this.moment().set('hour', 17).set('minute', 0).format('hh:mm A');
    this.startTime = this.sTime;
    this.endTime = this.eTime;

    await this.setStorageData();

    this.loadAssets();
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      location: ['', Validators.required],
      building: ['', Validators.required],
      floor: ['', Validators.required]
    });
  }

  private async setStorageData(): Promise<void> {
    await this.storage.getBuildingFloor().then((data: any) => {
      if (data?.location) {
        const month = this.moment(this.date).month() + 1;
        this.getBookingRestrictions(data.floor?.floorId, month, this.organizer);
        this.getControl('location').setValue(data.location?.locationId, { emitEvent: false });
        this.timeZone = data.location?.timeZone;
        this.getControl('building').setValue(data.building?.buildingId, { emitEvent: false });
        this.getControl('floor').setValue(data.floor?.floorId, { emitEvent: false });
        this.buildingSelected = data.building;
        this.resetDate();
        this.resetStartEndTime(
          this.buildingSelected?.bookingStartTime || '08:00 AM',
          this.buildingSelected?.bookingEndTime || '05:00 PM'
        );
      }
    });
  }

  private onOrganizerSearch(value: any): void {
    if ((value || '').length >= 3) {
      this.loadOrganizers(value);
    }
  }

  onOrganizerChanged(value: any): void {
    this.organizer = value ? this.organizers.find(x => x.UserId == value) : null;
    this.date = null;
    if (!this.organizer) {
      return;
    }
    this.loadAssets(true);
  }

  onLocationChanged(): void {
    const loc = this.location;
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(x => x.locationId == loc);
    }
    this.timeZone = this.allLocations.find(x => x.locationId == loc)?.timeZone;
    if (this.form.pristine) {
      return;
    }
    this.getControl('building').setValue(null);
    this.getControl('floor').setValue(null);
    this.date = null;
  }

  onBuildingChanged(): void {
    const building = this.building;
    if (this.allFloors && building) {
      this.assets.floors = this.allFloors.filter(x => x.buildingId == building);
    }
    if (this.form.pristine || !building) {
      return;
    }
    this.getControl('floor').setValue(null);
    this.date = null;
    this.buildingSelected = this.allBuildings.find(x => x.buildingId == building);
    this.bookingStartTime = this.buildingSelected?.bookingStartTime || '08:00 AM';
    this.bookingEndTime = this.buildingSelected?.bookingEndTime || '05:00 PM';
    this.resetStartEndTime();
  }

  onFloorChanged(): void {
    if (this.form.pristine) {
      return;
    }
    this.date = null;
  }

  timeChange(): void {
    this.sTime = this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
    this.eTime = this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
    this.timeError = this.moment(this.sTime).isSameOrAfter(this.eTime);
  }

  getControl(key: string): FormControl {
    return this.form.get(key) as FormControl;
  }

  private loadOrganizers(filter: string): void {
    this.isOrgsLoading = true;
    const url: string = `user/organizer-list?username=${filter}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.isOrgsLoading = false))
        .subscribe((res: any[]) => {
          this.organizers = res;
        }), 'organizersSub');
  }

  private loadAssets(force?: boolean): void {
    this.isLoading = true;

    const mapBll = this.mapBll;
    const res = mapBll?.assets;
    if (!force && res) {
      this.onAssets(res);
      this.isLoading = false;
      return;
    }

    let url = 'assets/get-assets';
    if (this.organizer) {
      url += `?organizer=${this.organizer.UserId}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.isLoading = false))
        .subscribe((res: any) => {
          if (mapBll) {
            mapBll.assets = res;
          }
          this.onAssets(res);
        }), 'assetsSub');
  }

  private onAssets(res: any): void {
    const assets = { locations: [], buildings: [], floors: [] };
    this.allAssets = res;
    this.allowedFloors = res.allowedFloors;
    assets.locations = res.data.map((x: any) => {
      return {
        locationId: x.locationId,
        locationName: x.locationName,
        timeZone: x.timeZone
      }
    });

    assets.buildings = res.data.map((x: any) => ({
      locationId: x.locationId,
      buildingId: x.buildingId,
      buildingName: x.buildingName,
      bookingStartTime: x.bookingStartTime,
      bookingEndTime: x.bookingEndTime
    }));

    assets.floors = res.data.map((x: any) => {
      return {
        buildingId: x.buildingId,
        floorId: x.floorId,
        floorName: x.floorName
      }
    });

    assets.locations = assets.locations.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === assets.locations.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    assets.buildings = assets.buildings.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === assets.buildings.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    assets.floors = assets.floors.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === assets.floors.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    this.allBuildings = assets.buildings;
    this.allFloors = assets.floors;
    this.allLocations = assets.locations;
    this.assets = this.filterByAllowedFloors(assets);

    const loc = this.location;
    const building = this.building;
    if (location) {
      this.timeZone = this.allLocations.find(l => l.locationId == loc)?.timeZone;
      this.buildingSelected = this.allBuildings.find(b => b.buildingId == building);
      this.bookingStartTime = this.buildingSelected?.bookingStartTime || '08:00 AM';
      this.bookingEndTime = this.buildingSelected?.bookingEndTime || '05:00 PM';
      this.resetStartEndTime();
    }

    if (!this.allowedFloors) {
      if (loc) {
        assets.buildings = assets.buildings.filter(x => x.locationId == loc);
      }

      if (building) {
        assets.floors = assets.floors.filter(x => x.buildingId == building);
      }
    }

    this.assets = assets;
  }

  private getBookingRestrictions(floorId, month, organizer) {
    return new Promise((resolve, _reject) => {
      const formData = new FormData();
      formData.append('FloorId', floorId);
      formData.append('month', month.toString());
      if (organizer) formData.append('organizer', organizer.UserId);
      this.isRestrictionsLoading = true;
      const url: string = 'user/booking-restriction';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1))
          .subscribe((res: any) => {
            if (res.building.advanceBookingDays && res.building.advanceBookingDays > 0) {
              const advanceBookingDate = this.moment().add(res.building.advanceBookingDays - 1, 'days').toDate();
              if (this.moment(this.date).isBefore(advanceBookingDate)) {
                this.date = null;
              }
            }
            if (res.building.bookingDays && res.building.bookingDays > 0) {
              const bookingLimitDate = this.moment().add(res.building.bookingDays - 1, 'days').toDate();
              if (this.moment(this.date).isAfter(bookingLimitDate)) {
                this.date = null;
              }
            }
            if (res.weekdaysAllowed) {
              if (!res.weekdaysAllowed.includes(this.moment(this.date).format('ddd'))) {
                this.date = null;
              }
            }
            if (res.areaBookedDates && res.areaBookedDates.length > 0) {
              if (res.areaBookedDates.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
                this.date = null
              }
            }
            if (res.floorCapacity && res.floorDates && res.floorDates.length > 0) {
              if (res.floorDates.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
                this.date = null;
              }
            }
            if (res.datesBlocked) {
              if (res.datesBlocked.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
                this.date = null;
              }
            }

            if (res.userWeeklyLimit) {
              const startWeek = this.moment(this.date).startOf('isoWeek');
              const endWeek = this.moment(this.date).endOf('isoWeek');
              let count = 0;
              if (res.userBookedDates) {
                res.userBookedDates.forEach((bookedDate) => {
                  if (this.moment(bookedDate).isSameOrAfter(startWeek) && this.moment(bookedDate).isSameOrBefore(endWeek)) {
                    count++;
                  }
                })
              }
              if (count >= res.userWeeklyLimit) {
                //this.date = null
              }
            }
            this.isRestrictionsLoading = false;
            resolve(true)
          }), 'bookingRestrictionsSub');
    });
  }

  private filterByAllowedFloors(assets: any): void {

    if (this.allowedFloors?.length > 0) {

      assets.locations = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({ locationId: obj.locationId, locationName: obj.locationName, timeZone: obj.timeZone }) // modify is a fictitious function that would apply some change to the items in the array
        return results;
      }, []);
      assets.locations = assets.locations.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.locations.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });
      assets.buildings = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({
          locationId: obj.locationId,
          buildingId: obj.buildingId,
          buildingName: obj.buildingName,
          bookingStartTime: obj.bookingStartTime,
          bookingEndTime: obj.bookingEndTime
        }) // modify is a fictitious function that would apply some change to the items in the array
        return results;
      }, []);
      assets.buildings = assets.buildings.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.buildings.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });
      assets.floors = this.allAssets.data.reduce((results, obj) => {
        if (this.allowedFloors.includes(obj.floorId.toString())) results.push({ buildingId: obj.buildingId, floorId: obj.floorId, floorName: obj.floorName }) // modify is a fictitious function that would apply some change to the items in the array
        return results;
      }, []);
      assets.floors = assets.floors.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.floors.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      })

      this.allLocations = assets.locations;
      this.allBuildings = assets.buildings;
      this.allFloors = assets.floors;

      const loc = this.location;
      const building = this.building;
      if (this.allLocations.findIndex(x => x.locationId == loc) != -1) {
        assets.buildings = assets.buildings.filter((x: any) => x.locationId == loc);
      } else {
        this.getControl('location').setValue(null);
      }

      if (this.allBuildings.findIndex(x => x.buildingId == building) != -1) {
        assets.floors = assets.floors.filter((x: any) => x.buildingId == building);
      } else {
        this.getControl('building').setValue(null);
      }
    } else {
      assets.locations = this.allLocations;
      assets.buildings = this.allBuildings;
      assets.floors = this.allFloors;
    }
    return assets;
  }

  async popupDatePicker(e: Event): Promise<any> {
    const opts = this.isMobileDevice ? {} : { event: e };
    const popover = await this.popoverController.create({
      component: DatePickerPage,
      cssClass: this.isMobileDevice ? 'popover-content-mobile' : 'popover-content-web',
      ...opts,
      side: 'right',
      componentProps: {
        floorId: this.floor,
        selectedDate: this.date,
        selectedType: 'single',
        timeZone: this.timeZone,
        organizer: this.organizer
      }
    });

    await popover.present();

    this.datePickerData = await popover.onDidDismiss();
    if (this.datePickerData.data) {
      const loc = this.location;
      this.timeZone = this.allLocations.find(l => l.locationId == loc)?.timeZone;
      this.date = this.moment(this.datePickerData.data).format('YYYY-MM-DD');
      this.resetStartEndTime(
        this.buildingSelected?.bookingStartTime || '08:00 AM',
        this.buildingSelected?.bookingEndTime || '05:00 PM'
      );
    }
  }

  private resetStartEndTime(startTime = this.bookingStartTime, endTime = this.bookingEndTime): void {
    if (this.canBookInTime(startTime) == false && this.timeValues.find(i => this.canBookInTime(i.timeValue))) {
      this.startTime = this.timeValues.find(i => this.canBookInTime(i.timeValue)).timeValue;
      if (this.moment(this.startTime, 'hh:mm A').isSameOrAfter(this.moment(endTime, 'hh:mm A'))) {
        const et = this.timeValues.find(i => this.moment(i.timeValue, 'hh:mm A').isAfter(this.moment(this.startTime, 'hh:mm A')) && this.canBookInTime(i.timeValue));
        if (et) {
          this.endTime = et.timeValue;
        }
      } else {
        this.endTime = endTime;
      }
    } else {
      this.startTime = startTime;
      this.endTime = endTime;
    }
  }

  canBookInTime(time: any, slot: string = ''): boolean {
    //As per APD-3711
    if (slot) {
      return true;
    }

    const tz = this.timeZone;
    if (this.date && time && tz) {
      const currentTime = this._moment.tz(new Date(), tz);
      const tzTime = this._moment.tz(this.date + ' ' + time, 'YYYY-MM-DD hh:mm A', tz);
      const bookingEndTime = this._moment.tz(this.date + ' ' + this.bookingEndTime, 'YYYY-MM-DD hh:mm A', tz);
      if (currentTime.isBefore(bookingEndTime)) {
        return true;
      }
      return tzTime.isAfter(currentTime);
    }
    return false;
  }

  private resetDate(): void {
    if (this.date && this.timeZone) {
      const currentDate = this.moment(this.moment().tz(this.timeZone).format('YYYY-MM-DD'));
      const selectedDate = this.moment(this.date);
      if (selectedDate.isBefore(currentDate)) {
        this.date = currentDate.format('YYYY-MM-DD');
      }
    }
  }

  closeModal(data: boolean): void {
    if (data) {
      this.sTime = this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
      this.eTime = this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
      this.modalController.dismiss({
        floorId: this.floor,
        date: this.date,
        timeZone: this.timeZone,
        startTime: this.sTime,
        endTime: this.eTime,
        organizer: this.isOrganizer ? this.organizer : null
      });
    } else {
      this.modalController.dismiss();
    }
  }

}

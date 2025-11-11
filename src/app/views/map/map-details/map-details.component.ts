import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule, ModalController, PopoverController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { debounceTime, finalize, take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { Organizer } from '../../../commons/organizer';
import { Time, timeValues } from '../../../commons/time-picker';
import { DirectivesModule } from '../../../directives/directives.module';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { DayMonthTranslateService } from '../../../services/i18n/day-month-translate.service';
import { StorageService } from '../../../services/storage/storage.service';
import { equalsIgnoreCase, focusElement, isPositiveNonZero } from '../../../utils/utils';
import { DatePickerPage } from '../../../views/modals/date-picker/date-picker.page';
import { MatSearchSelectComponent } from '../../shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../shared/fields/material/single-select/single-select.component';
import { MapBll } from '../map.bll';

@Component({
  standalone: true,
  selector: 'app-map-details',
  templateUrl: './map-details.component.html',
  styleUrls: ['./map-details.component.scss'],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,

    // Material
    ScrollingModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatSelectModule,
    // Material

    DirectivesModule,
    MatSearchSelectComponent,
    MatSingleSelectComponent,
    TranslateModule
  ]
})
export class MapDetailsComponent extends BasePage implements OnInit {

  @Input() fromRestrictions: boolean;

  @Input() fromNavigation: boolean;

  @Input() startTime: string;

  @Input() endTime: string;

  @Input() date: any;

  @Input() mapBll: MapBll;

  isMobileDevice: boolean;

  isLoading: boolean;

  isOrgsLoading: boolean;

  isRestrictionsLoading: boolean;

  assets: any;

  timeError: boolean;

  organizers: Organizer[] = [];

  form: FormGroup;

  readonly fieldStyles: { [key: string]: string } = {
    'border': 'none !important',
    'padding': '0 8px 0 0 !important',
    'height': '46px !important',
    'font-size': '17px !important'
  };

  private allowOrganizer: boolean;

  private allowGuestBooking: boolean;

  private guestEmailInput: string;

  private sTime: any;

  private eTime: any;

  readonly timeValues: Time[] = timeValues;

  private timeZone: any;

  private allBuildings: any[];

  private allFloors: any[];

  private allLocations: any[];

  private buildingSelected: any;

  private bookingStartTime: string = '08:00 AM';

  private bookingEndTime: string = '05:00 PM';

  private organizer: Organizer;

  private guest?: Organizer;

  get enabledGuestBooking(): boolean | undefined {
    return this.getControl('isGuestBooking')?.value;
  }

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

  get canSave(): boolean {
    return !this.isLoading && this.valid;
  }

  get valid(): boolean {
    return this.isValidForm && !this.timeError && !!this.date;
  }

  get isValidForm(): boolean {
    return this.form.valid && isPositiveNonZero(this.floor);
  }

  private get organizerId(): string | null {
    return this.guest?.email || this.organizer?.UserId;
  }

  get stateDate(): any {
    return history.state.date;
  }

  get fromEditBooking(): boolean {
    return history.state.fromEditBooking;
  }

  constructor(
    private api: ApiService,
    private device: DeviceService,
    private storage: StorageService,
    private formBuilder: FormBuilder,
    public dmts: DayMonthTranslateService,
    private modalController: ModalController,
    private popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
    const user: any = await this.storage.getUser();
    if (user) {
      this.organizer = {
        username: user.username,
        UserId: user.UserId,
        email: user.email
      };
      this.organizers.push(this.organizer);
    }

    if (this.fromNavigation) {
      await this.storage.getAccessRole().then((accessRole: any) => {
        if (accessRole.BOOKING?.includes('manageUserBooking')) {
          this.allowOrganizer = true;
        }
        if (accessRole.BOOKING?.includes('guestBooking')) {
          this.allowGuestBooking = true;
        }
      });

      if (this.allowOrganizer) {
        this.addOrganizerControl();
      }

      if (this.allowGuestBooking) {
        const control = new FormControl({ value: false, disabled: this.fromEditBooking });
        this.form.addControl('isGuestBooking', control, { emitEvent: false });
        this.addSubscription(control.valueChanges
          .subscribe((value: boolean) => {

            this.date = null;
            delete this.guest;

            if (value) {
              this.stopSubscription('organizerChangesSub');
              this.form.removeControl('organizer', { emitEvent: false });
              this.addGuestEmailControl();
            } else {
              this.stopSubscription('emailChangesSub');
              this.form.removeControl('guestEmail', { emitEvent: false });
              if (this.allowOrganizer) {
                this.addOrganizerControl();
              }
              this.loadAssets();
            }
          }));
      }
    }

    this.date = this.moment(this.date).format('YYYY-MM-DD');
    this.sTime = this.startTime ? this.moment(this.startTime).format('hh:mm A') : this.moment().set('hour', 8).set('minute', 0).format('hh:mm A');
    this.eTime = this.endTime ? this.moment(this.endTime).format('hh:mm A') : this.moment().set('hour', 17).set('minute', 0).format('hh:mm A');
    this.startTime = this.sTime;
    this.endTime = this.eTime;

    await this.setStorageData();

    this.loadAssets();
  }

  private addOrganizerControl(): void {
    const control = new FormControl(this.organizer?.UserId, [Validators.required]);
    this.form.addControl('organizer', control, { emitEvent: false });
    this.addSubscription(control.valueChanges
      .pipe(debounceTime(200))
      .subscribe((value: any) => {
        if (this.isDestroyed) {
          return;
        }
        this.onOrganizerSearch(value);
      }), 'organizerChangesSub');
  }

  private addGuestEmailControl(): void {
    if (this.guestEmailInput) {
      this.guest = { email: this.guestEmailInput };
    }
    const control = new FormControl(this.guestEmailInput || '', [Validators.required, Validators.email]);
    this.form.addControl('guestEmail', control, { emitEvent: false });
    this.addSubscription(control.valueChanges
      .subscribe((email: any) => {
        this.guestEmailInput = email;
        this.guest = { email };
      }), 'emailChangesSub');

    if (!this.device.isRealMobile) {
      focusElement('focusField');
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      location: ['', Validators.required],
      building: ['', Validators.required],
      floor: ['', Validators.required]
    });
  }

  private async setStorageData(): Promise<void> {
    await this.storage.getBuildingFloor().then(async (data: any) => {
      const loc = data?.location;
      if (loc) {
        const locationId = loc.locationId;
        const buildingId = data.building.buildingId;
        const floorId = data.floor.floorId;
        this.timeZone = loc.timeZone;
        const month = this.moment(this.date).month() + 1;
        this.getControl('location').setValue(locationId, { emitEvent: false });
        this.getControl('building').setValue(buildingId, { emitEvent: false });
        this.getControl('floor').setValue(floorId, { emitEvent: false });
        this.buildingSelected = data.building;
        await this.getBookingRestrictions(floorId, month);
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
    this.loadAssets();
  }

  onFocusOutEmail(): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed || this.isLoading) {
        return;
      }
      const control = this.getControl('guestEmail');
      if (!control?.valid) {
        return;
      }
      const email = this.guest?.email;
      if (!email) {
        return;
      }
      if (equalsIgnoreCase(this.assets.guest, email)) {
        return;
      }
      this.loadAssets();
    }, 300);
  }

  onLocationChanged(): void {
    const loc = this.location;
    if (this.allBuildings && this.assets) {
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
        .subscribe((res: Organizer[]) => {
          if (this.isDestroyed) {
            return;
          }
          this.organizers = res;
        }), 'organizersSub');
  }

  private loadAssets(): void {

    const org = this.organizerId;

    if (!org) {
      return;
    }

    const res = this.mapBll.assets[org];
    if (res) {
      this.onAssestsLoaded(res);
      return;
    }

    this.isLoading = true;

    const url: string = `assets/get-assets?organizer=${org}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.isLoading = false))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.mapBll.assets[org] = res;
          this.onAssestsLoaded(res);
        }), 'assetsSub');
  }

  private onAssestsLoaded(res: any): void {
    const assets = { locations: [], buildings: [], floors: [], guest: undefined };

    const allowedFloors: string[] = res.allowedFloors;

    if (this.guest) {
      assets.guest = this.guest.email;
    }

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
    this.filterByAllowedFloors(res, assets, allowedFloors);

    const loc = this.location;
    const building = this.building;
    if (location) {
      this.timeZone = this.allLocations.find(l => l.locationId == loc)?.timeZone;
      this.buildingSelected = this.allBuildings.find(b => b.buildingId == building);
      this.bookingStartTime = this.buildingSelected?.bookingStartTime || '08:00 AM';
      this.bookingEndTime = this.buildingSelected?.bookingEndTime || '05:00 PM';
      this.resetStartEndTime();
    }

    if (!allowedFloors) {
      if (loc) {
        assets.buildings = assets.buildings.filter(x => x.locationId == loc);
      }

      if (building) {
        assets.floors = assets.floors.filter(x => x.buildingId == building);
      }
    }

    this.assets = assets;
  }

  private async getBookingRestrictions(floorId: string, month: any): Promise<void> {
    return new Promise((resolve, _reject) => {
      this.isRestrictionsLoading = true;
      const formData = new FormData();
      formData.append('FloorId', floorId);
      formData.append('month', month.toString());
      if (this.organizerId) {
        formData.append('organizer', this.organizerId);
      }
      const url: string = 'user/booking-restriction';
      this.addSubscription(
        this.api.post(url, formData)
          .pipe(take(1), finalize(() => this.isRestrictionsLoading = false))
          .subscribe((res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.applyBookingRestrictions(res);
            resolve();
          }), 'bookingRestrictionsSub');
    });
  }

  private applyBookingRestrictions(res: any): void {

    const advanceBookingDays: number = res.building.advanceBookingdays;
    const bookingDays: number = res.building.bookingDays;

    if (advanceBookingDays > 0) {
      const advanceBookingDate = this.moment().add(advanceBookingDays - 1, 'days').toDate();
      if (this.moment(this.date).isBefore(advanceBookingDate)) {
        this.date = null;
        return;
      }
    }

    if (bookingDays > 0) {
      const bookingLimitDate = this.moment().add(bookingDays - 1, 'days').toDate();
      if (this.moment(this.date).isAfter(bookingLimitDate)) {
        this.date = null;
        return;
      }
    }

    if (res.weekdaysAllowed) {
      if (!res.weekdaysAllowed.includes(this.moment(this.date).format('ddd'))) {
        this.date = null;
        return;
      }
    }

    if (res.areaBookedDates?.length > 0) {
      if (res.areaBookedDates.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
        this.date = null;
        return;
      }
    }

    if (res.floorCapacity && res.floorDates?.length > 0) {
      if (res.floorDates.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
        this.date = null;
        return;
      }
    }

    if (res.datesBlocked) {
      if (res.datesBlocked.includes(this.moment(this.date).format('YYYY-MM-DD'))) {
        this.date = null;
        return;
      }
    }
  }

  private filterByAllowedFloors(res: any, assets: any, allowedFloors?: string[]): void {
    if (allowedFloors?.length > 0) {
      assets.locations = res.data.reduce((results, obj) => {
        if (allowedFloors.includes(obj.floorId.toString())) {
          results.push({
            locationId: obj.locationId,
            locationName: obj.locationName,
            timeZone: obj.timeZone
          }); // modify is a fictitious function that would apply some change to the items in the array
        }
        return results;
      }, []);
      assets.locations = assets.locations.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.locations.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });
      assets.buildings = res.data.reduce((results, obj) => {
        if (allowedFloors.includes(obj.floorId.toString())) results.push({
          locationId: obj.locationId,
          buildingId: obj.buildingId,
          buildingName: obj.buildingName,
          bookingStartTime: obj.bookingStartTime,
          bookingEndTime: obj.bookingEndTime
        }); // modify is a fictitious function that would apply some change to the items in the array
        return results;
      }, []);
      assets.buildings = assets.buildings.filter((thing, index) => {
        const _thing = JSON.stringify(thing);
        return index === assets.buildings.findIndex(obj => {
          return JSON.stringify(obj) === _thing;
        });
      });
      assets.floors = res.data.reduce((results, obj) => {
        if (allowedFloors.includes(obj.floorId.toString())) {
          results.push({
            buildingId: obj.buildingId,
            floorId: obj.floorId,
            floorName: obj.floorName
          }); // modify is a fictitious function that would apply some change to the items in the array
        }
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
  }

  async popupDatePicker(event: Event): Promise<any> {
    const opts = this.isMobileDevice ? {} : { event };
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
        organizer: this.organizer,
        guest: this.guest
      }
    });

    await popover.present();

    const data = await popover.onDidDismiss();
    if (data.data) {
      delete this.fromRestrictions;
      const loc = this.location;
      this.timeZone = this.allLocations.find(l => l.locationId == loc)?.timeZone;
      this.date = this.moment(data.data).format('YYYY-MM-DD');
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
    // As per APD-3711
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
        organizer: this.allowOrganizer ? this.organizer : null,
        guest: this.allowGuestBooking ? this.guest : null
      });
    } else {
      this.modalController.dismiss();
    }
  }

}

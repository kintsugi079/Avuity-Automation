import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { IonicModule, PopoverController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, skipWhile } from 'rxjs';
import { BasePage } from '../../commons/base.page';
import { DeviceService } from '../../services/device/device.service';
import { Home } from '../home/home.model';
import { DatePickerPage } from '../modals/date-picker/date-picker.page';
import { CalendarBll } from './calendar.bll';
import { BookingDetails, BuildingDetails, CommunityDetails, Data } from './calendar.model';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  standalone: true,
  selector: 'app-calendar',
  templateUrl: './calendar.page.html',
  styleUrls: ['./calendar.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatProgressBarModule,
    FullCalendarModule,
    TranslateModule
  ],
  providers: [CalendarBll]
})
export class CalendarPage extends BasePage {

  isMobileDevice: boolean;
  calendarForm: FormGroup;
  selectedSegment: string = 'monthly';
  month: any;
  timezone: string;
  start: string;
  end: string;
  selectedVal: string;
  selectedLocation: string;
  selectedBuilding: string;

  isCalendarInit$: Observable<boolean>;
  isLoading$: Observable<boolean>;
  bookingDetails$: Observable<BookingDetails[]>;
  myBookings$: Observable<Home>;
  buildingDetails$: Observable<BuildingDetails>;
  data$: Observable<Data[]>;
  communityDetails$: Observable<CommunityDetails>;

  @ViewChild('calendar') calendar: FullCalendarComponent;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    private popoverController: PopoverController,
    private device: DeviceService,
    private formBuilder: FormBuilder,
    public bll: CalendarBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ionViewDidEnter(): void {
    this.bll.storage.getCalendarBuildingFloor().then(async (data) => {
      if (data) {
        this.selectedLocation = data.location?.locationId;
        this.selectedBuilding = data.building?.buildingId;
      }
    }).then(() => {
      this.initCalendarPage();
    })

    this.selectedVal = 'Month';
    this.bll.setViewType('dayGridMonth');
    this.bll.setIsMobile(this.isMobileDevice);
    this.isLoading$ = this.bll.isLoading$;
    this.isCalendarInit$ = this.bll.isCalendarInit$;
    this.myBookings$ = this.bll.myBookings$;
    this.bookingDetails$ = this.bll.bookingDetails$;
    this.buildingDetails$ = this.bll.buildingDetails$;
    this.data$ = this.bll.data$;
    this.communityDetails$ = this.bll.communityDetails$;
    this.start = this.moment().subtract(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.timezone = this.zoneName;
    this.addSubscription(this.isCalendarInit$.pipe(skipWhile(value => value === false)).subscribe((data) => {
      const to = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        if (data && this.calendar) {
          const cal = this.calendar.getApi();
          if (!cal) return;
          if (!this.month)
            this.month = cal.getCurrentData().viewTitle;
          this.bll.setViewType(cal.getCurrentData().currentViewType)
          this.selectedVal = cal.getCurrentData().currentViewType === 'dayGridMonth' ? 'Month' :
            cal.getCurrentData().currentViewType === 'timeGridWeek' ? 'Week' : 'Day';
        }
        clearTimeout(to);
      }, 100);
    }), 'calendarInitSub');
  }

  ionViewDidLeave(): void {
    this.bll.isGeneralAdmission = true;
  }

  private createForm(): void {
    this.calendarForm = this.formBuilder.group({
      locationId: [{ value: '', disabled: false }],
      buildingId: [{ value: '', disabled: false }],
    })
    this.bll.setForm(this.calendarForm);
  }

  async initCalendarPage() {
    const colorDark = (await this.bll.storage.getTheme()) || '#656565';
    const lighterColor = this.lightenHexColor(colorDark, 70);
    document.documentElement.style.setProperty('--event-branding-lighter', lighterColor);
    await this.bll.loadBuildingData();
    this.addSubscription(this.buildingDetails$.subscribe(buildingDetail => {
      if (buildingDetail) {
        if (!this.selectedLocation && !this.bll.isEditBooking) this.bll.loadCalendarBookings(this.timezone, this.start, this.end, null, null);
        if (this.bll.isEditBooking || this.isMobileDevice) {
          this.bll.isEditBooking = false;
          if ((this.selectedLocation && this.selectedBuilding)) this.bll.onBuildingChange(this.selectedBuilding, this.timezone, this.start, this.end);
          else if ((this.selectedLocation && !this.selectedBuilding)) this.bll.onLocationChange(this.selectedLocation, this.timezone, this.start, this.end);
          else this.bll.loadCalendarBookings(this.timezone, this.start, this.end, null, null);
        }
      }
    }), 'buildingDetailSub');
  }

  lightenHexColor(hex: string, amount: number): string {
    // Remove the '#' if it's present
    hex = hex.replace(/^#/, '');

    // Parse the hex into its RGB components
    let num = parseInt(hex, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00FF) + amount;
    let b = (num & 0x0000FF) + amount;

    // Clamp the values to ensure they're within the valid range [0, 255]
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));

    // Reconstruct the color in hexadecimal form
    const newHex = (r << 16) | (g << 8) | b;
    return '#' + newHex.toString(16).padStart(6, '0').toUpperCase();
  }

  async BuildingChange(event) {
    this.selectedBuilding = event.detail.value;
    await this.bll.onBuildingChange(this.selectedBuilding, this.timezone, this.start, this.end);
  }

  async LocationChange(event) {
    this.selectedLocation = event.detail.value;
    await this.bll.onLocationChange(this.selectedLocation, this.timezone, this.start, this.end);
  }

  gotoPrev() {
    const calendar = this.calendar.getApi();
    calendar.prev();
    this.month = calendar.getCurrentData().viewTitle;
  }

  gotoNext() {
    const calendar = this.calendar.getApi();
    calendar.next();
    this.month = calendar.getCurrentData().viewTitle;
  }

  gotoDay() {
    const calendar = this.calendar.getApi();
    calendar.today();
    this.month = calendar.getCurrentData().viewTitle;
  }

  ChangeView() {
    if (this.calendar) {
      const calendar = this.calendar.getApi();
      if (this.selectedVal === 'Month') {
        calendar.changeView('dayGridMonth');
        this.month = calendar.getCurrentData().viewTitle;
      }
      else if (this.selectedVal === 'Week') {
        calendar.changeView('timeGridWeek');
        this.month = calendar.getCurrentData().viewTitle;
      }
      else if (this.selectedVal === 'Day') {
        calendar.changeView('timeGridDay');
        this.month = calendar.getCurrentData().viewTitle;
      }
      this.bll.setViewType(calendar.getCurrentData().currentViewType);
    }
  }

  async refreshCalendarPage() {
    await this.bll.loadBuildingData().then(() => {
      if (this.selectedLocation && this.selectedBuilding) { this.bll.onBuildingChange(this.selectedBuilding, this.timezone, this.start, this.end); }
      else if (this.selectedLocation) { this.bll.onLocationChange(this.selectedLocation, this.timezone, this.start, this.end); }
      else { this.bll.loadCalendarBookings(this.timezone, this.start, this.end, null, null); }
    })
  }

  async openPopupCalendar(opts = {}) {
    const popoverController = await this.popoverController.create({
      component: DatePickerPage,
      cssClass: this.isMobileDevice ? 'popover-content-mobile' : 'popover-content-web',
      ...opts,
      side: 'right',
      componentProps: {
        selectedDate: this.bll.date,
        selectedType: 'single',
        timeZone: this.timezone
      }
    });
    await popoverController.present();

    const result = await popoverController.onDidDismiss();
    if (result.data) {
      let dataSelected = this.moment(result.data).format('YYYY-MM-DD');
      const calendar = this.calendar.getApi();
      calendar.gotoDate(dataSelected);
      this.month = this.moment(calendar.getCurrentData().currentDate).format('MMMM D, YYYY');
    }
  }

  public async openCalendarModal(val) {
    if (val === 'Day') {
      await this.openPopupCalendar({
        breakpoints: [0, 0.2, 0.5, 1],
        initialBreakpoint: 0.5,
        canDismiss: true
      });
    }
  }

}

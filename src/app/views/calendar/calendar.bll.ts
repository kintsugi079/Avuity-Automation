import { forwardRef, Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Calendar, CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { ModalController } from '@ionic/angular';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { Language } from '../../commons/i18n.model';
import { BookingData } from '../home/home.model';
import { BookingInfoPage } from '../modals/booking-info/booking-info.page';
import { BookingPopupPage } from '../modals/booking-popup/booking-popup.page';
import { BookingDetails, BuildingDetails, CommunityDetails, Data } from './calendar.model';

@Injectable()
export class CalendarBll extends BaseBll {

  calendarOptions: CalendarOptions;
  date: any
  endDate: any;

  buildingList: any = [];
  locationList: any = [];
  assets;
  calForm: FormGroup;
  events: any[] = [];
  currentData: any[] = [];
  cal_result: any;
  isLoaded: boolean;
  isEditBooking: boolean;
  isMobile: boolean;
  viewType: string;
  timezone = this.zoneName;
  start: string;
  end: string;

  selectedLocation;
  selectedBuilding;
  bookingList: any = [];
  generalAdmisions: any = [];
  comList: any = [];

  isGeneralAdmission: boolean = true;

  private bookingDetails: BehaviorSubject<BookingDetails[]> = new BehaviorSubject<BookingDetails[]>(null);
  private myBookings: BehaviorSubject<BookingData> = new BehaviorSubject<BookingData>(null);
  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private buildingDetails: BehaviorSubject<BuildingDetails> = new BehaviorSubject<BuildingDetails>(null);
  private data: BehaviorSubject<Data[]> = new BehaviorSubject<Data[]>([]);
  private communityDetails: BehaviorSubject<CommunityDetails> = new BehaviorSubject<CommunityDetails>(null);
  private isCalendarInit: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  get locationId() {
    return this.calForm.get('locationId');
  }

  get buildingId() {
    return this.calForm.get('buildingId');
  }

  constructor(
    injector: Injector,
    private modalController: ModalController
  ) {
    super(injector);
  }

  // Calendar Init
  private async initCalendar() {
    this.events = [];
    this.start = this.moment().subtract(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.date = this.moment().format('YYYY-MM-DD');
    this.endDate = this.moment(this.date, 'YYYY-MM-DD').add(30, 'd').format('YYYY-MM-DD');
    this.bookingDetails?.forEach((booking) => {
      booking?.forEach((item) => {
        if (item.AreaId === null) {
          let obj = {
            imageUrl: item.picture, title: item.username, start: this.moment(item.date).format('YYYY-MM-DD'),
            floorName: item.floorName, areaId: item.AreaId, FloorId: item.FloorId, bName: item.buildingName, firstName: item.firstName, lastName: item.lastName,
            Id: item.UserId, areaName: item.areaName, startDateTime: this.moment(item.date).format('YYYY-MM-DDTHH:mm:ss'), endDateTime: this.moment(item.date).format('YYYY-MM-DDTHH:mm:ss'),
            imageAdd: this.baseUrl, myBooking: false, genAd: true, backgroundColor: 'var(--event-branding-lighter)', overlap: true
          };
          this.events.push(obj);
        } else {
          item.StartTs = new Date(this._moment.utc(item.StartTs).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss'));
          item.EndTs = new Date(this._moment.utc(item.EndTs).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss'));
          let obj = {
            imageUrl: item.picture, title: item.username, start: item.StartTs, end: item.EndTs, areaName: item.areaName,
            floorName: item.floorName, Id: item.UserId, bName: item.buildingName, firstName: item.firstName,
            lastName: item.lastName, areaId: item.AreaId, FloorId: item.FloorId, imageAdd: this.baseUrl,
            startDateTime: this.moment(item.StartTs).format('MM/DD/YYYY hh:mm a (ddd)'),
            endDateTime: this.moment(item.EndTs).format('MM/DD/YYYY hh:mm a (ddd)'), sDateTime: this.moment(item.StartTs).format('hh:mm A'),
            myBooking: false, genAd: false, backgroundColor: 'var(--event-branding-lighter)', overlap: true, timeZone: item.timeZone
          };
          this.events.push(obj);
        }
      });
    });
    this.bookingList?.forEach(mBooking => {
      mBooking.startDateTime = this._moment.utc(mBooking.startDateTime).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
      mBooking.endDateTime = this._moment.utc(mBooking.endDateTime).tz(this.zoneName).format('YYYY-MM-DDTHH:mm:ss');
      let obj = {
        start: mBooking.startDateTime, end: mBooking.endDateTime,
        areaName: mBooking.areaName, bName: mBooking.buildingName, fName: mBooking.floorName, areaId: mBooking.areaId, FloorId: mBooking.FloorId, Id: mBooking.UID, UID: mBooking.UID,
        startDateTime: this.moment(mBooking.startDateTime).format('MM/DD/YYYY hh:mm a (ddd)'), endDateTime: this.moment(mBooking.endDateTime).format('MM/DD/YYYY hh:mm a (ddd)'), myBooking: true,
        sDateTime: this.moment(mBooking.startDateTime).format('hh:mm A'), genAd: false, backgroundColor: 'var(--primary)', overlap: true,
        timeZone: mBooking.timeZone
      };
      this.events.push(obj);
    });
    this.generalAdmisions?.forEach(genAd => {
      let obj = {
        bName: genAd.buildingName, floorName: genAd.floorName, lName: genAd.locationName, areaId: '', FloorId: genAd.FloorId, Id: genAd.Id,
        start: this.moment(genAd.date).format('YYYY-MM-DD'), startDateTime: this.moment(genAd.date).format('YYYY-MM-DD'), myBooking: true, genAd: true, backgroundColor: 'var(--primary)', overlap: true
      };
      this.events.push(obj);
    });
    this.isLoaded = true;
    forwardRef(() => Calendar);
    // let selectedLang = '';
    this.storage.getLanguage().then((lang: Language) => {
      // selectedLang = lang['FlagCode'];
      this.calendarOptions = {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        editable: true,
        initialView: this.viewType,
        eventContent: !this.isMobile ? this.renderEventContent :
          (this.viewType === 'dayGridMonth' ? this.rendermobileContent : this.renderEventContent),
        headerToolbar: false,
        events: this.events,
        eventColor: 'var(--primary)',
        selectable: true,
        eventTimeFormat: { hour12: false, },
        slotMinTime: '00:00',
        slotMaxTime: '24:00',
        scrollTime: '08:00',
        dayMaxEventRows: 2,
        height: '100%',
        eventStartEditable: false,
        locale: lang['FlagCode'],
        // validRange: {
        //   start: this.date,
        //   end: this.endDate
        // },
        // eventDisplay: !this.isMobile ? 'block' : (this.viewType === 'dayGridMonth' ? 'list-item' : 'block'),
        eventDisplay: 'block',
        dateClick: this.handleDateClick.bind(this),
        eventClick: this.handleEventClick.bind(this),
        eventDragStop: this.handleEventDragStop.bind(this)
      };
      this.isCalendarInit.next(true);
    });
  }

  setForm(form: FormGroup): void {
    this.calForm = form;
  }

  setIsMobile(isMobile: boolean): void {
    this.isMobile = isMobile;
  }

  setViewType(viewType: string): void {
    this.viewType = viewType;
  }

  rendermobileContent(eventInfo, createElement) {
    let innerHtml;
    if (!eventInfo.event._def.extendedProps.myBooking && eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div style='display: list-item; align-items: center; margin-right: 4px; margin-left: 2px; border-radius: 6em; height: 20px;'>" + eventInfo.event._def.title + " - " + eventInfo.event._def.extendedProps.floorName + "</div>"
      return createElement = { html: "<div style='margin-left: 2px; align-items: center;'>" + innerHtml + "</div>" }
    } else if (!eventInfo.event._def.extendedProps.myBooking && !eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div style='display: list-item; align-items: center; margin-right: 4px; margin-left: 2px; border-radius: 6em; height: 20px;'>" + eventInfo.event._def.title + " - " + eventInfo.event._def.extendedProps.areaName + "</div>"
      return createElement = { html: "<div style='margin-left: 2px;' align-items: center;>" + innerHtml + "</div>" }
    }
    if (eventInfo.event._def.extendedProps.myBooking && eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div style='display: list-item; align-items: center; margin-right: 4px; margin-left: 2px; border-radius: 6em; height: 20px;'>" + eventInfo.event._def.extendedProps.floorName + "</div>"
      return createElement = { html: "<div style='margin-left: 2px; align-items: center;'>" + innerHtml + "</div>" }
    } else if (eventInfo.event._def.extendedProps.myBooking && !eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div style='display: list-item; align-items: center; margin-right: 4px; margin-left: 2px; border-radius: 6em; height: 20px;'>" + eventInfo.event._def.extendedProps.areaName + "</div>"
      return createElement = { html: "<div style='margin-left: 2px; align-items: center;'>" + innerHtml + "</div>" }
    }
  }

  renderEventContent(eventInfo, createElement) {
    let innerHtml;
    //Check if event has image
    if (!eventInfo.event._def.extendedProps.myBooking && eventInfo.event._def.extendedProps.genAd) {
      if (eventInfo.event._def.extendedProps.imageUrl) {
        let finalUrl = eventInfo.event._def.extendedProps.imageAdd + eventInfo.event._def.extendedProps.imageUrl;
        innerHtml = "<img style='display: inline-flex; margin-right: 4px; width:2em; height: 2em; border-radius: 6em;' src='" +
          finalUrl + "'>" + "<strong>" + eventInfo.event._def.title + "</strong>" + " - " + eventInfo.event._def.extendedProps.floorName;
      } else {
        innerHtml = "<div style='width: 2em; height: 2em; background-color: darkgray; margin-right: 4px; display: inline-flex; align-items: center; justify-content: center;  border-radius: 6em;'>" +
          eventInfo.event._def.extendedProps.firstName[0].toUpperCase() + eventInfo.event._def.extendedProps.lastName[0].toUpperCase() + "</div>" + " <strong> " +
          eventInfo.event._def.title + "</strong>" + " - " + eventInfo.event._def.extendedProps.floorName;
      }
      return createElement = { html: "<div style='font-size: 12px; overflow: hidden; white-space: normal; display: flex; align-items  : center;'>" + innerHtml + "</div>" }
    }
    else if (!eventInfo.event._def.extendedProps.myBooking && !eventInfo.event._def.extendedProps.genAd) {
      if (eventInfo.event._def.extendedProps.imageUrl) {
        let finalUrl = eventInfo.event._def.extendedProps.imageAdd + eventInfo.event._def.extendedProps.imageUrl;
        innerHtml = "<div id='parentDiv' style='display: flex; flex-direction: column; padding: 2px 0px 2px 2px;'>" +
          "<div id='timeId' style='display: flex; margin-left: 3em;'>" + "<strong>" + eventInfo.event._def.extendedProps.sDateTime + "</strong>" + "</div>" +
          "<div id='headerDiv' style='display: flex; flex-direction: row; margin-left: 8px; justify-content: start; align-items: center;'>" +
          "<img style='display: inline-flex; margin-right: 4px; width:2em; height:2em; border-radius: 6em;' src='" + finalUrl + "'>" +
          "<div id='titleId'> <strong>" + eventInfo.event._def.title + "</strong>" + " - " + eventInfo.event._def.extendedProps.areaName + "</div></div>";
      } else {
        innerHtml = "<div id='parentDiv' style='display: flex; flex-direction: column; padding: 2px 0px 2px 2px;'>" +
          "<div id='timeId' style='display: flex; margin-left: 3em;'>" + "<strong>" + eventInfo.event._def.extendedProps.sDateTime + "</strong>" + "</div>" +
          "<div id='headerDiv' style='display: flex; flex-direction: row; margin-left: 8px; justify-content: start; align-items: center;'>" +
          "<div id='initialsDiv' style = 'width: 24px; height: 22px; background-color: darkgray; margin-right: 4px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6em;'>" +
          eventInfo.event._def.extendedProps.firstName[0].toUpperCase() + eventInfo.event._def.extendedProps.lastName[0].toUpperCase() +
          "</div>" +
          "<div id='titleId'> <strong>" + eventInfo.event._def.title + "</strong>" + " - " + eventInfo.event._def.extendedProps.areaName + "</div></div>";
      }
      return createElement = { html: "<div style='font-size: 12px; overflow: hidden; white-space: normal;'>" + innerHtml + "</div>" }
    }
    if (eventInfo.event._def.extendedProps.myBooking && eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div id='myBookingGen' style='display: contents; align-items: center; justify-content: center;'>" +
        eventInfo.event._def.extendedProps.floorName + "</div>";
    } else if (eventInfo.event._def.extendedProps.myBooking && !eventInfo.event._def.extendedProps.genAd) {
      innerHtml = "<div id='myBooking' style='padding: 2px 0px 2px 0px;'>" + eventInfo.event._def.extendedProps.sDateTime + " - " + "<strong>" + eventInfo.event._def.extendedProps.areaName + "</strong></div>";
    }
    return createElement = { html: "<div id='mainElement' style='padding-left: 4px; font-size: 12px; overflow: hidden; white-space: normal; display: flex;'>" + innerHtml + "</div>" }
  }

  async loadBuildingData(): Promise<void> {
    this.storage.getAccessRole().then((access) => {
      if (!access.BOOKING?.includes('generalBuidlingCheckIn')) {
        this.isGeneralAdmission = false;
      }
    })
    this.isLoading.next(true);
    const url: string = 'assets/get-assets?include_all_locations=0';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe((res: BuildingDetails) => {
          this.buildingDetails.next(res);
          let data: Data[] = [];
          let allowedFloors = res.allowedFloors;
          for (let [i, b] of res.data.entries()) {
            data.push(b);
          }
          this.assets = this.filterByAllowedFloors(data, allowedFloors)
          this.buildingList = [...new Map(this.assets.map(item => [item['buildingName'], item])).values()]
          this.locationList = [...new Map(this.assets.map(item => [item['locationName'], item])).values()]

          this.buildingList.splice(0, 0, { buildingName: 'None' });  // use unshift
          this.locationList.splice(0, 0, { locationName: 'None' });  // use unshift
          this.storage.getCalendarBuildingFloor().then((data) => {
            if (data) {
              this.selectedLocation = data.location;
              this.calForm.controls['locationId'].setValue(data.location?.locationId);
              this.locationId.setValue(data.location?.locationId);
              this.setBuildingList(data.location?.locationId);
              this.selectedBuilding = data.building;
              this.calForm.controls['buildingId'].setValue(data.building?.buildingId);
              this.buildingId.setValue(data.building?.buildingId);
            }
          })
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading.next(false);
              break;
          }
        }), 'loadAssetsSub');
  }

  async onBuildingChange(buildingId, timezone: string, start: string, end: string) {
    this.selectedBuilding = buildingId;
    this.buildingList?.forEach(building => {
      if (building.buildingId == buildingId) {
        this.selectedBuilding = building;
      }
    });

    if (buildingId == 'none') {
      this.selectedBuilding = null;
    } else if (!buildingId || buildingId === '') {
      this.isLoading.next(true);
      await this.loadCalendarBookings(timezone, start, end, null, this.selectedLocation?.locationId);
    }
    else if (buildingId && this.selectedLocation) {
      await this.loadCalendarBookings(timezone, start, end, buildingId, null);
      this.storage.saveCalendarBuildingFloor({ location: this.selectedLocation, building: this.selectedBuilding });
    }
  }

  async onLocationChange(locationId, timezone: string, start: string, end: string) {
    this.selectedLocation = locationId;
    this.locationList?.forEach(location => {
      if (location.locationId === locationId) {
        this.selectedLocation = location;
      }
    });
    this.setBuildingList(locationId);
    this.calForm.controls['buildingId'].setValue('none');
    this.buildingId.setValue('none');
    this.selectedBuilding = null;
    if (!locationId)
      this.selectedLocation = null;
    this.storage.saveCalendarBuildingFloor({ location: this.selectedLocation, building: this.selectedBuilding });
    await this.loadCalendarBookings(timezone, start, end, null, locationId);
  }

  setBuildingList(locationId) {
    this.buildingList = this.assets.filter((building) => { return (building.locationId === locationId) });
    this.buildingList.splice(0, 0, { buildingName: 'None' })
    this.buildingList = [...new Map(this.buildingList.map(item => [item['buildingName'], item])).values()];
  }

  loadCalendarBookings(timezone: string, start: string, end: string, BuildingId?: number, LocationId?: any) {
    let url: string = `community/get-bookings?start=${start}&end=${end}&timeZone=${timezone}`;
    this.isLoading.next(true);
    if (BuildingId) {
      url = `community/get-bookings?start=${start}&end=${end}&timeZone=${timezone}&BuildingId=${BuildingId}`;
    } else if (LocationId) {
      url = `community/get-bookings?start=${start}&end=${end}&timeZone=${timezone}&LocationId=${LocationId}`;
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe((res: CommunityDetails) => {
          this.communityDetails.next(res);
          this.bookingDetails.next(res.items);
          if (BuildingId) this.loadMyBookings(timezone, start, end, BuildingId, null);
          else if (LocationId) this.loadMyBookings(timezone, start, end, null, LocationId);
          else this.loadMyBookings(timezone, start, end);
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              this.isLoading.next(false);
              break;
          }
        }), 'loadCommunityBookingSUb');
  }

  loadMyBookings(timezone: string, start: string, end: string, BuildingId?: number, LocationId?: any) {
    let url: string;
    if (!BuildingId && !LocationId) url = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}`;
    else if (BuildingId) url = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}&BuildingId=${BuildingId}`;
    else if (LocationId) url = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}&LocationId=${LocationId}`;
    this.addSubscription(this.api.get(url).pipe(take(1)).subscribe((res: BookingData) => {
      this.myBookings.next(res);
      this.bookingList = [];
      for (let [_i, b] of res.data.entries()) {
        this.bookingList.push(b);
      }
      this.generalAdmisions = [];
      for (let [_i, g] of res.generalAdmissions.entries()) {
        let shouldInclude = true;
        if (this.selectedLocation?.locationName && g.locationName && g.locationName !== this.selectedLocation.locationName) {
          shouldInclude = false;
        }
        if (this.selectedBuilding?.buildingName && g.buildingName && g.buildingName !== this.selectedBuilding.buildingName) {
          shouldInclude = false;
        }
        if (shouldInclude) {
          this.generalAdmisions.push(g);
        }
      }
      this.initCalendar();
      this.isLoading.next(false);
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server');
          this.isLoading.next(false);
          break;
      }
    }), 'loadMyBookingsSub');
  }

  filterByAllowedFloors(assets, allowedFloors) {
    if (allowedFloors?.length > 0) {
      assets = assets.filter((obj: any) => {
        return allowedFloors.includes(obj.floorId);
      })
    }
    return assets;
  }

  async openMyBookingsModal(opts = {}) {
    const modal = await this.modalController.create({
      component: BookingPopupPage,
      ...opts,
    });
    modal.onDidDismiss().then((data: any) => {
      const d = data.data;
      if (!d) {
        return;
      }
      if (d.isEditBooking) {
        this.isEditBooking = d?.isEditBooking;
        return;
      }
      if (this.selectedLocation && this.selectedBuilding) {
        this.onBuildingChange(this.selectedBuilding.buidlingId, this.timezone, this.start, this.end);
      } else if (this.selectedLocation) {
        this.onLocationChange(this.selectedLocation.locationId, this.timezone, this.start, this.end);
      } else {
        this.loadCalendarBookings(this.timezone, this.start, this.end);
      }
    });
    modal.present();
  }

  // Calendar Events
  private async handleDateClick(arg: any) {
    this.currentData = [];
    this.currentData.push(arg);
    let _dateString;
    let _isDataPresent = false;
    this.currentData.forEach((item) => { _dateString = item.dateStr; })

    for (let i = 0; i < this.events.length; i++) {
      if (this.moment(this.events[i].start).format('YYYY-MM-DD').includes(_dateString)) {
        _isDataPresent = true;
        break;
      }
    }

    console.log('_isDataPresent');

    if (_isDataPresent) {
      await this.openMyBookingsModal({
        breakpoints: [0, 0.2, 0.5, 1],
        initialBreakpoint: 1.0,
        canDismiss: true,
        componentProps: {
          dateString: _dateString,
          mybooking: this.bookingList,
          communityBookings$: this.bookingDetails$,
          generalAdmissions: this.generalAdmisions,
          isGeneralAdmission: this.isGeneralAdmission
        },
      });
    }
  }

  async bookingInfo(booking) {
    const modal = await this.modalController.create({
      component: BookingInfoPage,
      cssClass: this.isMobile ? '' : 'sc-ion-modal-web',
      breakpoints: [0, 0.2, 0.85, 1],
      initialBreakpoint: 1.0,
      canDismiss: true,
      componentProps: {
        myBooking: booking,
        isCalendar: true,
        isGeneralAdmission: this.isGeneralAdmission
      }
    });
    modal.onDidDismiss().then((data) => {
      if (data.data?.isEditBooking) { this.isEditBooking = data.data?.isEditBooking; }
      if (data.data && !data.data?.isEditBooking && data.data?.isChanged) {
        if (this.selectedLocation && this.selectedBuilding) { this.onBuildingChange(this.selectedBuilding.buidlingId, this.timezone, this.start, this.end); }
        else if (this.selectedLocation) { this.onLocationChange(this.selectedLocation.locationId, this.timezone, this.start, this.end); }
        else { this.loadCalendarBookings(this.timezone, this.start, this.end, null, null); }
      }
    });
    await modal.present();
  }

  async handleEventClick(arg) {
    this.bookingInfo(arg.event._def.extendedProps);
  }

  handleEventDragStop(_) {
    // noop
  }

  //#region Observable Getters
  public get bookingDetails$(): Observable<BookingDetails[]> {
    return this.bookingDetails.asObservable();
  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isCalendarInit$(): Observable<boolean> {
    return this.isCalendarInit.asObservable();
  }

  public get myBookings$(): Observable<BookingData> {
    return this.myBookings.asObservable();
  }

  public get buildingDetails$(): Observable<BuildingDetails> {
    return this.buildingDetails.asObservable();
  }

  public get data$(): Observable<Data[]> {
    return this.data.asObservable();
  }

  public get communityDetails$(): Observable<CommunityDetails> {
    return this.communityDetails.asObservable();
  }
  //#endregion Observable Getters

}

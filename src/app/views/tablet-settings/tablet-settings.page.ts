import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, IonicModule, NavController } from '@ionic/angular';
import * as XLSX from 'xlsx';
import { BasePage } from '../../commons/base.page';
import { TabletSettingsBll } from './tablet-settings.bll';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-tablet-settings',
  templateUrl: './tablet-settings.page.html',
  styleUrls: ['./tablet-settings.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  providers: [TabletSettingsBll]
})
export class TabletSettingsPage extends BasePage implements OnInit {

  isLoading: boolean;

  busy: boolean;

  areaList: any[] = [];

  forms: any[] = [];

  assetData: any[] = [];

  moment = this._moment;

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get baseUrl(): string {
    return this.bll.baseUrl;
  }

  constructor(
    public bll: TabletSettingsBll,
    private route: ActivatedRoute,
    private nav: NavController,
    private alert: AlertController
  ) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.route.queryParams.subscribe(async params => {
      const areaIds = params.areas;
      if (!areaIds?.length) {
        return;
      }
      const areas = await this.bll.getAreaListDetail(areaIds);
      const items = await this.bll.getTabletSettingsByArea(areaIds);

      this.sortAreas(areas);

      areas.forEach((area) => {
        let form = items.find(i => i.AreaId == area.AreaId);
        if (form) {
          form.confirmUser = form.confirmUser ? true : false;
          form.showBookedBy = form.showBookedBy ? true : false;
          form.isTeamsMeetingEnabled = form.isTeamsMeetingEnabled ? true : false;
          form.isUserInviteEnabled = form.isUserInviteEnabled ? true : false;
          form.o365Name = form.o365Name != "null" ? form.o365Name : "";
          form.accidentalBooking = form.accidentalBooking.toString();
          form.tabletUrl = form.tabletUrl ? encodeURI(this.baseUrl + '/VuSpace/booking/vubook?id=' + form.id + '') : '';
          area.tabletUrl = form.tabletUrl;
          form = { ...form };
        } else {
          form = { AreaId: area.AreaId, roomLabel: area.areaName, o365Name: area.o365_name ? area.o365_name : "", accidentalBooking: "0", confirmUser: true, showBookedBy: true, isUserInviteEnabled: false, isTeamsMeetingEnabled: false, tabletUrl: "" };
        }
        this.forms.push(form);
      });
      this.areaList = areas;
    }));
  }

  async saveSettings(form) {
    this.busy = true;
    form.loading = true;
    this.forms = [...this.forms];
    this.bll.createTabletSettings(form).then((res: any) => {
      form.loading = false;
      form.id = res.data.id;
      form.tabletUrl = encodeURI(this.baseUrl + '/VuSpace/booking/vubook?id=' + res.data.id + '');
      this.forms = [...this.forms];
      this.busy = false;
    });
  }

  addAreas(): void {
    const ids = this.areaList.map(x => x.AreaId).sort((a: any, b: any) => a - b);
    const url = `areas?selectedAreas=${ids}`;
    this.nav.navigateRoot(url);
  }

  async exportToExcel() {
    this.busy = true;
    let dataToExport = this.areaList
      .map(obj => ({
        'Location': obj.locationName,
        'Building': obj.buildingName,
        'Floor': obj.floorName,
        'Area Name': obj.areaName,
        'Area Id': obj.AreaId,
        'Tablet Url': obj.tabletUrl
      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'Tablet-Settings.xlsx');
    this.busy = false;
  }

  async saveAllSettings() {
    if (this.forms.length > 0) {
      this.busy = true;
      let count = 0;
      this.forms.forEach(((form) => {
        this.bll.createTabletSettings(form).then(((res) => {
          count++;
          form.id = res.data.id;
          if (count == this.forms.length) {
            this.busy = false;
          }
        }).bind(this));
      }).bind(this));
    }
  }

  async showAllSettings() {
    this.busy = true;
    let areaIds = [];
    this.areaList = [];
    this.forms = [];
    let items = await this.bll.getAllTabletSettings();

    let forms = [];
    items.forEach((item) => {
      item.accidentalBooking = item.accidentalBooking.toString();
      forms.push(item);
      areaIds.push(item.AreaId);
    });

    let areas = await this.bll.getAreaListDetail(areaIds);
    this.sortAreas(areas);
    areas.forEach(area => {
      let form = forms.find(i => i.AreaId == area.AreaId);
      this.forms.push(form);

      area.tabletUrl = form?.tabletUrl
      this.areaList.push(area);
    });

    this.busy = false;
  }

  private sortAreas(areas) {
    areas.sort(
      function (a, b) {
        if (a.locationName === b.locationName) {
          if (a.buildingName === b.buildingName) {
            if (a.floorName === b.floorName) {
              return a.areaName > b.areaName ? 1 : -1;
            } else {
              return a.floorName > b.floorName ? 1 : -1;
            }
          } else {
            return a.buildingName > b.buildingName ? 1 : -1;
          }
        } else {
          return a.locationName > b.locationName ? 1 : -1;
        }
      });
  }

  getSettingsUrl(form) {
    return encodeURI(this.baseUrl + '/VuSpace/booking/vubook?id=' + form.id + '');
  }

  generateUrl(form) {
    form.tabletUrl = this.getSettingsUrl(form);
    this.forms = [...this.forms];
  }

  async onCloseClick(index) {

    const delAlert = await this.alert.create({
      header: 'Confirm Delete',
      message: 'This will delete settings from Database.  Are you sure you want to delete this record?',
      cssClass: 'my-custom-class',
      buttons: [
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            if (this.forms[index].id) {
              this.busy = true;
              this.bll.deleteTabletSettings(this.forms[index].id).then((() => {
                this.areaList.splice(index, 1);
                this.forms.splice(index, 1);
                this.busy = false;
              }).bind(this));
            } else {
              this.areaList.splice(index, 1);
              this.forms.splice(index, 1);
            }
          },
        },
        {
          text: 'Cancel',
          handler: () => {
          },
        }
      ],
    });
    await delAlert.present();
  }

}

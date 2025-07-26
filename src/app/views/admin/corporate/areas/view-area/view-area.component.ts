import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DataType, Property, PropertyRow } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { baseUrl, evaluate, toAnciable } from '../../../../../utils/utils';
import { AreaDetailBll } from '../area-detail.bll';
import { AreaDialogComponent } from '../area-dialog/area-dialog.component';
import { AreaBll } from '../area.bll';
import { Amenity, AreaDetailVM, AreaVM, Sensor } from '../areas.model';

interface DialogData {
  area: AreaVM;
  bll: AreaBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-view-area',
  templateUrl: './view-area.component.html',
  styleUrls: ['./view-area.component.scss'],
  providers: [AreaDetailBll]
})
export class ViewAreaComponent extends Base implements OnInit {

  canManageSensor: boolean;

  detail: PropertyRow[];

  sensorDataSource: MatTableDataSource<Sensor>;

  isLoading: boolean = true;

  readonly displayedColumns: string[] = [
    'label1',
    'value1',
    'label2',
    'value2'
  ];

  readonly sensorDataColumns: string[] = [
    'sensor',
    'name',
    'log',
    'signalLevel',
    'batteryLevel',
    'star'
  ];

  get area(): AreaVM {
    return this.data.area;
  }

  get bll(): AreaBll {
    return this.data.bll;
  }

  get areaDetail(): AreaDetailVM {
    return this.detailBll.area;
  }

  get sensorData(): Sensor[] {
    return this.areaDetail?.sensorData || [];
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  get allowed(): boolean {
    const locations = this.detailBll.allowedLocations || [];
    return locations.length ? locations.includes(this.area.locationId) : true;
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialog: MatDialog,
    private detailBll: AreaDetailBll
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.area);
    this.addSubscription(this.detailBll.isLoading$.subscribe(x => this.isLoading = x));
    this.detailBll.storage.getAccessRole().then((access: any) => {
      const config = access.TECHNOLOGY as string[];
      if (config?.includes('sensorManage')) {
        this.canManageSensor = true;
      }
    });
    this.addSubscription(this.detailBll.area$.subscribe(_res => {
      this.data.area = this.areaDetail;
      this.updateDetail(this.areaDetail);
      this.sensorDataSource = new MatTableDataSource(this.sensorData);
    }));
    this.loadAreaDetail();
    this.bll.loadNeighborhoods(this.area.floorId);
    this.bll.loadBookingStandards();
  }

  private getBookingStandard(id: string): string | undefined {
    const array = this.bll.bookingStandards;
    return array && array.find(x => x.booking_standard_id == id)?.booking_standard_name;
  }

  private getAmenityNames(amenities: Amenity[]): string | undefined {
    return amenities?.length ? amenities.map(x => x.AmenityName).join(', ') : undefined;
  }

  private loadAreaDetail(): void {
    this.detailBll.loadAreaDetail(this.area.id);
  }

  private updateDetail(area: AreaDetailVM): void {
    if (!this.detail) {
      return;
    }
    const properties = this.detail.reduce((acc: Property[], one) => acc.concat(one.data), []);
    properties.forEach(x => {
      if (!x) return;
      const key = x.key;
      if (key == 'x') return;
      let value = area[key];
      if (key == 'amenities') {
        value = this.getAmenityNames(value);
      } else if (key == 'bookingStandardId') {
        value = this.getBookingStandard(value);
      }
      x.value = x.type == DataType.Boolean ? toAnciable(value) : evaluate(value);
    });
  }

  private createDetail(area: AreaVM): void {
    const bookingStandardName = this.getBookingStandard(area.bookingStandardId);
    const id = new Property('id', 'Area ID', area.id);
    const name = new Property('name', 'Area Name', area.name);
    const floor = new Property('floor', 'Floor Name', area.floor);
    const building = new Property('building', 'Building Name', area.building);
    const location = new Property('location', 'Location Name', area['location']);
    const description = new Property('description', 'Area Description', area.description || '(not set)');
    const capacity = new Property('capacity', 'Capacity', area.capacity);
    const areaType = new Property('areaType', 'Area Type Name', area.areaType);
    const department = new Property('department', 'Department Name', area.department);
    const o365Name = new Property('o365Name', 'O365 / Google Resource Email', area.o365Name);
    const neighborhood = new Property('neighborhood', 'Neighborhood Name', area.neighborhood);
    const group = new Property('areaGroup', 'Group Name', area.areaGroup || '(not set)');
    const motionZone = new Property('motionZone', 'Motion Zone', area.motionZone || '(not set)');
    const isMapped = new Property('mapped', 'Is Mapped', area['mapped'], DataType.Boolean);
    const isVisible = new Property('visible', 'Is Visible', toAnciable(area.visible), DataType.Boolean);
    const isBookable = new Property('bookable', 'Is Bookable', toAnciable(area.bookable), DataType.Boolean);
    const isTrafficArea = new Property('trafficArea', 'Is Traffic Area', toAnciable(area.trafficArea), DataType.Boolean);
    const isPrivate = new Property('private', 'Is Private', toAnciable(area.private), DataType.Boolean);
    const bookingStandard = new Property('bookingStandardId', 'Booking Standard Name', bookingStandardName);
    const amenities = new Property('amenities', 'Amenities');
    const spaceId = new Property('spaceId', 'Area Space ID', area.spaceId || '(not set)');

    const row1 = new PropertyRow();
    row1.data.push(id, name);

    const row2 = new PropertyRow();
    row2.data.push(description, floor);

    const row3 = new PropertyRow();
    row3.data.push(building, location);

    const row4 = new PropertyRow();
    row4.data.push(capacity, department);

    const row5 = new PropertyRow();
    row5.data.push(areaType, group);

    const row6 = new PropertyRow();
    row6.data.push(neighborhood, o365Name);

    const row7 = new PropertyRow();
    row7.data.push(motionZone, isMapped);

    const row8 = new PropertyRow();
    row8.data.push(isVisible, isBookable);

    const row9 = new PropertyRow();
    row9.data.push(isTrafficArea, isPrivate);

    const row10 = new PropertyRow();
    row10.data.push(bookingStandard, amenities);

    const row11 = new PropertyRow();
    row11.data.push(spaceId);

    const detail = [row1, row2, row3, row4, row5, row6, row7, row8, row9, row10, row11];
    this.detail = detail;
  }

  viewSensor(sensor: Sensor): void {
    const url = `${baseUrl}/sensors/view-sensor/${sensor.SensorId}`
    window.open(url);
  }

  editSensor(sensor: Sensor): void {
    const url = `${baseUrl}/sensors/edit-sensor/${sensor.SensorId}`;
    window.open(url);
  }

  openQRCode(): void {
    const url = `https://chart.scrippter.com/chart?chs=300x300&cht=qr&chl=${this.area.id}`;
    window.open(url);
  }

  signalLevel(sensor: Sensor): string | undefined {
    const icon = this.detailBll.signalLevelImage(sensor.signalLvl);
    return icon ? `../assets/icons/signal/${icon}` : undefined;
  }

  batteryLevel(sensor: Sensor): string {
    const icon = this.detailBll.batteryLevelImage(sensor.batteryLvl);
    return icon ? `../assets/icons/battery/${icon}` : undefined;
  }

  onSortChange(sort: Sort): void {
    this.sensorDataSource.data = this.sensorDataSource.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      const column = sort.active;
      if (column == 'name' && direction) {
        const x = a.sensorName;
        const y = b.sensorName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'log' && direction) {
        const x = a.lastLogTs;
        const y = b.lastLogTs;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column == 'signalLevel' && direction) {
        const x = a.signalLvl;
        const y = b.signalLvl;
        return direction == 'desc' ? y - x : x - y;
      } else if (column == 'batteryLvl' && direction) {
        const x = a.batteryLvl;
        const y = b.batteryLvl;
        return direction == 'desc' ? y - x : x - y;
      } else {
        const x = a.SensorId;
        const y = b.SensorId;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  onEdit(): void {
    this.editArea(this.area);
  }

  private editArea(area: AreaVM): void {
    area = copy(area);
    const data = { area, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AreaDialogComponent, {
      data,
      width: '94%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AreaVM) => {
        if (!result) {
          return;
        }
        this.loadAreaDetail();
        this.bll.areasSubject.next(true);
      });
  }

}

import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DataType, Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate, isUndefined, toAnciable } from '../../../../../utils/utils';
import { BookingRestrictionDetailBll } from '../booking-restriction-detail.bll';
import { BookingRestrictionDialogComponent } from '../booking-restriction-dialog/booking-restriction-dialog.component';
import { BookingRestrictionsBll } from '../booking-restrictions.bll';
import { BookingRestrictionDetailVM, BookingRestrictionVM } from '../booking-restrictions.model';

interface DialogData {
  restriction: BookingRestrictionVM;
  bll: BookingRestrictionsBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-booking-restriction',
  templateUrl: './view-booking-restriction.component.html',
  styleUrls: ['./view-booking-restriction.component.scss'],
  providers: [BookingRestrictionDetailBll]
})
export class ViewBookingRestrictionComponent extends Base implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): BookingRestrictionsBll {
    return this.data.bll;
  }

  get restriction(): BookingRestrictionVM {
    return this.data.restriction;
  }

  get title(): string {
    const txt = 'Booking Restriction';
    return `${txt} - ${this.restriction.name}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewBookingRestrictionComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public bll: BookingRestrictionDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.restriction);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadBookingRestrictionDetail(this.restriction.id);
    this.addSubscription(this.bll.bookingRestriction$.subscribe(() => {
      const restriction = this.bll.bookingRestriction;
      this.data.restriction = restriction;
      this.updateDetail(restriction);
    }));
  }

  private updateDetail(restriction: BookingRestrictionDetailVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const key = x.key;
      const value = restriction[key];
      if (key == 'floors') {
        x.value = this.getFloors(value);
      } else if (key == 'areaGroups') {
        x.value = this.getAreaGroups(value);
      } else {
        x.value = x.type == DataType.Boolean ? toAnciable(value) : evaluate(value);
      }
    });
  }

  private createDetail(restriction: BookingRestrictionVM): void {
    const name = new Property('name', 'Booking Restriction Name', restriction.name);
    const weeklyLimit = new Property('weeklyLimit', 'Booking Days Limit per Week');
    const floors = new Property('floors', 'Allowed Building/Floors for Booking');
    const areaGroups = new Property('areaGroups', 'Allowed Floors/Area Groups for Booking');
    const allowOtherSite = new Property('allowOtherSite', 'Allow Booking at Other Sites/Floors', undefined, DataType.Boolean);
    const weekdays = new Property('weekdayNames', 'Weekdays');
    this.detail = [name, weeklyLimit, floors, areaGroups, allowOtherSite, weekdays];
  }

  private getFloors(ids: string[]): string {
    if (!ids?.length) {
      return '(not set)';
    }
    const array = this.listBll.floors || [];
    const names = array.filter(x => ids.includes(x.FloorId)).map(x => x.floorName);
    return names.join(', ');
  }

  private getAreaGroups(ids: string[]): string {
    if (!ids?.length) {
      return '(not set)';
    }
    const array = this.listBll.areaGroups || [];
    const names = array.filter(x => ids.includes(x.id)).map(x => x.groupName);
    return names.join(', ');
  }

  showValue(value: any): boolean {
    return !isUndefined(value);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.restriction);
  }

  onEdit(): void {
    this.editRestriction(this.restriction);
  }

  private editRestriction(a: BookingRestrictionVM): void {
    const restriction = copy(a);
    const data = { restriction, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(BookingRestrictionDialogComponent, {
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
      .subscribe((result: BookingRestrictionVM) => {
        this.bll.loadBookingRestrictionDetail(data.restriction.id);
        if (!result) {
          return;
        }
        this.listBll.loadBookingRestrictions();
      });
  }

}

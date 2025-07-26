import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { AreaGroupDialogComponent } from '../area-group-dialog/area-group-dialog.component';
import { AreaGroupsBll } from '../area-groups.bll';
import { Area, AreaGroupVM } from '../area-groups.model';
import { AreaGroupDetailBll } from './area-group-detail.bll';

interface DialogData {
  group: AreaGroupVM;
  bll: AreaGroupsBll;
}

@Component({
  standalone: false,
  selector: 'app-view-area-group',
  templateUrl: './view-area-group.component.html',
  styleUrls: ['./view-area-group.component.scss'],
  providers: [AreaGroupDetailBll]
})
export class ViewAreaGroupComponent extends Base implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): AreaGroupsBll {
    return this.data.bll;
  }

  get group(): AreaGroupVM {
    return this.data.group;
  }

  get title(): string {
    const txt = 'Area Group';
    return `${txt} - ${this.group.name}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewAreaGroupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: AreaGroupDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.group);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadGroupDetail(this.group.id);
    this.addSubscription(this.bll.group$.subscribe(() => {
      this.data.group = this.bll.group;
      this.updateDetail(this.group);
    }));
  }

  private updateDetail(group: AreaGroupVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      let value = group[x.key];
      if (x.key == 'areas') {
        const areas = (value as Area[]).map((x: Area) => x.AreaName).join(', ');
        value = areas?.length ? areas : '(not set)';
      } else if (x.key == 'weekDays') {
        value = this.getWeekdays(value);
      }
      x.value = value;
    });
  }

  private createDetail(group: AreaGroupVM): void {
    const id = new Property('id', 'Group ID', group.id);
    const name = new Property('name', 'Group Name', group.name);
    const floor = new Property('floor', 'Floor Name', group.floor);
    const building = new Property('building', 'Building Name', group.building);
    const location = new Property('location', 'Location Name', group.location);
    const weekDays = new Property('weekDays', 'Weekdays', group.weekDays);
    const areas = new Property('areas', 'Areas');
    this.detail = [id, name, location, building, floor, weekDays, areas];
  }

  private getWeekdays(days: string[]): string {
    if (!days?.length) {
      return '(not set)';
    }
    return this.bll.getWeekdayList()
      .filter(x => days.includes(x.value))
      .map(x => x.label).join(', ');
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.group);
  }

  onEdit(): void {
    this.editAreaGroup(this.group);
  }

  private editAreaGroup(a: AreaGroupVM): void {
    const group = copy(a);
    const data = { group, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AreaGroupDialogComponent, {
      data,
      width: '94%',
      height: '98%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: AreaGroupVM) => {
        if (!result) {
          return;
        }
        this.bll.loadGroupDetail(result.id);
        this.listBll.loadAreaGroups();
      });
  }

}

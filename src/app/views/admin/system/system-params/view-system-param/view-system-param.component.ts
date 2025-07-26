import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { SystemParamDialogComponent } from '../system-param-dialog/system-param-dialog.component';
import { SystemParamsBll } from '../system-params.bll';
import { SystemParamVM } from '../system-params.model';
import { SystemParamDetailBll } from './system-param-detail.bll';

interface DialogData {
  param: SystemParamVM;
  bll: SystemParamsBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-system-param',
  templateUrl: './view-system-param.component.html',
  styleUrls: ['./view-system-param.component.scss'],
  providers: [SystemParamDetailBll]
})
export class ViewSystemParamComponent extends Base implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): SystemParamsBll {
    return this.data.bll;
  }

  get param(): SystemParamVM {
    return this.data.param;
  }

  get title(): string {
    const txt = 'System Param';
    return `${txt} - ${this.param.name}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get allowUpdate(): boolean {
    return this.param.isUserEditable;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewSystemParamComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: SystemParamDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.param);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadParamDetail(this.param.id);
    this.addSubscription(this.bll.param$.subscribe(() => {
      const param = this.bll.param;
      this.data.param = param;
      this.updateDetail(param);
    }));
  }

  private updateDetail(param: SystemParamVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const value = param[x.key];
      x.value = evaluate(value);
    });
  }

  private createDetail(param: SystemParamVM): void {
    const id = new Property('id', 'Param ID', param.id);
    const group = new Property('group', 'Param Group', param.group);
    const name = new Property('name', 'Param Name', param.name);
    const value = new Property('value', 'Param Value', param.value);
    const desc = new Property('description', 'Param Description', param.description);
    this.detail = [id, group, name, value, desc];
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.param);
  }

  onEdit(): void {
    this.editParam(this.param);
  }

  private editParam(a: SystemParamVM): void {
    const obj = copy(a);
    const data = { param: obj, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(SystemParamDialogComponent, {
      data,
      width: '55%',
      height: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: SystemParamVM) => {
        if (!result) {
          return;
        }
        this.bll.loadParamDetail(result.id);
        this.listBll.loadSystemParams();
      });
  }

}

import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { UserRoleDetailBll } from '../user-role-detail.bll';
import { UserRoleDialogComponent } from '../user-role-dialog/user-role-dialog.component';
import { UserRolesBll } from '../user-roles.bll';
import { UserRoleVM } from '../user-roles.model';

interface DialogData {
  role: UserRoleVM;
  bll: UserRolesBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-user-role',
  templateUrl: './view-user-role.component.html',
  styleUrls: ['./view-user-role.component.scss'],
  providers: [UserRoleDetailBll]
})
export class ViewUserRoleComponent extends Base implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): UserRolesBll {
    return this.data.bll;
  }

  get role(): UserRoleVM {
    return this.data.role;
  }

  get accessList(): string[] {
    return this.role.accessList;
  }

  get title(): string {
    const txt = 'User Role';
    return `${txt} - ${this.role.name}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewUserRoleComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: UserRoleDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.createDetail(this.role);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadRoleDetail(this.role.id);
    this.addSubscription(this.bll.role$.subscribe(() => {
      const role = this.bll.role;
      this.data.role = role;
      this.updateDetail(role);
    }));
  }

  private updateDetail(role: UserRoleVM): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => {
      const value = role[x.key];
      x.value = x.key == 'locations' ? this.getLocations(value) : evaluate(value);
    });
    this.role.accessList = [...this.accessList];
  }

  private createDetail(role: UserRoleVM): void {
    const name = new Property('name', 'User Role', role.name);
    const desc = new Property('description', 'Role Description', role.description);
    const locations = new Property('locations', 'Restrict certain configuration to location(s)', this.getLocations(role.locations));
    const hierarchy = new Property('hierarchy', 'Role Hierarchy', role.hierarchy);
    this.detail = [name, desc, locations, hierarchy];
  }

  private getLocations(ids: string[]): string {
    if (!ids?.length) {
      return '(not set)';
    }
    const array = this.listBll.locations || [];
    const names = array.filter(x => ids.includes(x.LocationId)).map(x => x.locationName);
    return names.join(', ');
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.role);
  }

  onEdit(): void {
    this.editRole(this.role);
  }

  private editRole(a: UserRoleVM): void {
    const role = copy(a);
    const data = { role, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(UserRoleDialogComponent, {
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
      .subscribe((result: UserRoleVM) => {
        if (!result) {
          return;
        }
        this.bll.loadRoleDetail(result.id);
        this.listBll.loadUserRoles();
      });
  }

}

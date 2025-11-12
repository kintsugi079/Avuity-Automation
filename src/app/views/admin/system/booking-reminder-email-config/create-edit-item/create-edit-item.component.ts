import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../../../../commons/base.page';
import { BookingReminderEmailConfigBll } from '../booking-reminder-email-config.bll';
import { BookingReminder, Location } from '../booking-reminder-email-config.model';

@Component({
  standalone: true,
  selector: 'app-create-edit-item',
  templateUrl: './create-edit-item.component.html',
  styleUrls: ['./create-edit-item.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MatDialogModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  providers: [BookingReminderEmailConfigBll]
})
export class CreateEditItemComponent extends BasePage implements OnInit {

  isLoading: boolean;

  locations: Location[];

  form: FormGroup;

  constructor(
    private dialogRef: MatDialogRef<CreateEditItemComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BookingReminder,
    public bll: BookingReminderEmailConfigBll,
    private formBuilder: FormBuilder
  ) {
    super(bll);
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.locations$.subscribe(items => {
      this.locations = items;
      if (this.data?.id) {
        this.data.LocationId = this.data.LocationId.toString();
        this.form.patchValue(this.data);
      }
    }));
    this.bll.loadlocatiosList();

  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      id: [''],
      LocationId: ['', Validators.required],
      notifyTime: ['', Validators.required],
      language: [''],
      note: ['']
    });
  }

  createUpdateItem(): void {
    this.bll.createUpdateItem(this.form.value, this.dialogRef);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

}

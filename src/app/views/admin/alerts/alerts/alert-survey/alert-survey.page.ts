import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatStepper } from '@angular/material/stepper';
import { Params } from '@angular/router';
import { IonDatetime, IonicModule } from '@ionic/angular';
import { BaseMoment } from '../../../../../commons/base.moment';
import { IPage } from '../../../../../commons/page';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { AlertSurveryBll } from './alert-survey.bll';
import { State } from './alert-survey.model';
import { CommonModule } from '@angular/common';
import { MaterialModule } from './material.module';
import { MatCardModule } from '@angular/material/card';

@Component({
  standalone: false,
  selector: 'app-alert-survey',
  templateUrl: './alert-survey.page.html',
  styleUrls: ['./alert-survey.page.scss'],
  providers: [AlertSurveryBll]
})
export class AlertSurveyPage extends BaseMoment implements OnInit, IPage {

  @ViewChild('stepper') stepper?: MatStepper;

  @ViewChild('datetime1') datetime1?: IonDatetime;

  @ViewChild('datetime2') datetime2?: IonDatetime;

  isLoading: boolean;

  busy: boolean;

  state: State = { isInitial: true };

  formGroups: FormGroup[] = [];

  private params: Params = {};

  readonly isFutureDate = (dateString: string) => {
    const date = this.moment(dateString);
    return date.isSameOrBefore();
  };

  get instanceId(): string {
    return this.params.instanceId;
  }

  get areaId(): string {
    return this.params.areaId;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get valid(): boolean {
    return this.formGroups.every(x => x.valid);
  }

  get dirty(): boolean {
    return this.formGroups.some(x => x.dirty);
  }

  get canSave(): boolean {
    return !this.isOperationRunning && this.valid && this.dirty;
  }

  get canReset(): boolean {
    return !this.isOperationRunning && this.dirty;
  }

  get canDeactivate(): boolean {
    return !this.isOperationRunning && !this.dirty;
  }

  constructor(private bll: AlertSurveryBll,
    private formBuilder: FormBuilder
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.addSubscription(this.bll.state$.subscribe((state: State) => {
      this.state = state;
    }));
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      this.params = params;
      this.reset();
      this.state = { isInitial: true };
      const valid = this.validate();
      if (!valid) {
        this.state = { isError: true };
        return;
      }
      this.bll.loadQuestions(this.instanceId, this.areaId);
    }));
  }

  protected onDestroy(): void {
    // Do nothing
  }

  private validate(): boolean {
    return !isNullOrWhitespace(this.instanceId) && !isNullOrWhitespace(this.areaId);
  }

  private createForm(): void {
    const fg0 = this.formBuilder.group({
      control: ['']
    });
    const fg1 = this.formBuilder.group({
      control: ['', Validators.required]
    });
    const fg2 = this.formBuilder.group({
      control: ['', Validators.required]
    });
    const fg3 = this.formBuilder.group({
      control: ['', Validators.required],
      detail: ['']
    });
    const fg4 = this.formBuilder.group({
      control: ['']
    });
    const fg5 = this.formBuilder.group({
      control: ['']
    });
    this.formGroups.push(fg0, fg1, fg2, fg3, fg4, fg5);
  }

  getFormGroup(i: number): FormGroup {
    return this.formGroups[i];
  }

  getQuestion(i: number): string {
    return this.bll.steps[i].question;
  }

  getAnswer(i: number): string {
    let value = this.getValue(i);
    if (i == 2 || i == 4) {
      value = value ? this.moment(value).format('MM-DD-YYYY hh:mm A') : '';
    } else if (i == 3) {
      const detail = this.getFormGroup(3).controls['detail'].value;
      value = value == 'Yes' && !isNullOrWhitespace(detail) ? `${value}, ${detail}` : value;
    }
    return value;
  }

  showAnswer(i: number): boolean {
    if (!this.stepper || this.stepper.selectedIndex == i) {
      return false;
    }
    const step = this.stepper.steps.get(i);
    return step ? step.interacted && step.completed : false;
  }

  getValue(i: number): string {
    return this.getFormGroup(i).controls['control'].value;
  }

  needDetail(): boolean {
    return this.getValue(3) == 'Yes';
  }

  saveChanges(): void {
    this.submit();
  }

  discardChanges(): void {
    this.reset();
  }

  reset(): void {
    if (!this.canReset) {
      return;
    }
    if (this.stepper) {
      this.stepper.reset();
    }
    if (this.datetime1) {
      this.datetime1.reset();
    }
    if (this.datetime2) {
      this.datetime2.reset();
    }
  }

  submit(): void {
    if (!this.canSave) {
      return;
    }
    const c0 = this.getFormGroup(0).controls['control'];
    const c1 = this.getFormGroup(1).controls['control'];
    const c2 = this.getFormGroup(2).controls['control'];
    const c3 = this.getFormGroup(3).controls['control'];
    const d3 = this.getFormGroup(3).controls['detail'];
    const c4 = this.getFormGroup(4).controls['control'];
    const c5 = this.getFormGroup(5).controls['control'];

    const v0 = c0.value || '';
    const v1 = c1.value;
    const v2 = c2.dirty ? this.moment(c2.value).format('MM-DD-YYYY hh:mm A') : '';
    let v3 = c3.value;
    v3 = v3 == 'Yes' ? JSON.stringify({ value: v3, explain: d3.value }) : v3;
    const v4 = c4.dirty ? this.moment(c4.value).format('MM-DD-YYYY hh:mm A') : '';
    const v5 = c5.value || '';

    const formData = new FormData();
    formData.append('instanceId', this.instanceId);
    formData.append('cleanliness', v0);
    formData.append('1', v1);
    formData.append('2', v2);
    formData.append('3', v3);
    formData.append('4', v4);
    formData.append('5', v5);

    this.bll.submit(formData, () => {
      this.reset();
      this.state = { isSuccess: true };
    });
  }

}

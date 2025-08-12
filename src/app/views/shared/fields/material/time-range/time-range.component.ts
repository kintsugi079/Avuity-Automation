import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BaseMoment } from '../../../../../commons/base.moment';
import {
  fullTime24hValues,
  fullTimeValues,
  qurterTimeValues,
  Time as TimeValue,
  timeValues
} from '../../../../../commons/time-picker';
import { MatSingleSelectComponent } from '../single-select/single-select.component';

const DATE_TIME_FORMAT: string = 'YYYY-MM-DDTHH:mm:ss';

interface Time {
  value: string;
  disabled?: boolean;
}

@Component({
  selector: 'mat-time-range',
  templateUrl: './time-range.component.html',
  styleUrls: ['./time-range.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSingleSelectComponent
  ]
})
export class MatTimeRangeComponent extends BaseMoment implements OnInit {

  @Output('change') change$ = new EventEmitter<any>();

  @Input() label?: string;

  @Input() start?: any;

  @Input() end?: any;

  @Input() timeFormat?: string = 'hh:mm A';

  @Input() timeGap?: number = 30; // in minutes

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  options: Time[];

  endTimes: Time[];

  error: boolean;

  form: FormGroup;

  readonly isOptionDisabled = (x: Time) => x.disabled;

  get startTime(): string {
    return this.get('start');
  }

  get endTime(): string {
    return this.get('end');
  }

  get showHint(): boolean {
    return !this.startTime || !this.endTime;
  }

  get is24Hour(): boolean {
    return this.timeFormat == 'hh:mm';
  }

  constructor(private formBuilder: FormBuilder) {
    super();
  }

  ngOnInit(): void {
    this.options = this.getOptions();
    this.createForm();
    //this.updateEndTimes();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.form) {
      return;
    }
    const currentStartValue = changes.start?.currentValue;
    const previousStartValue = changes.start?.previousValue;
    if (!!currentStartValue && currentStartValue != previousStartValue) {
      if (this.startTime != this.start) {
        this.getControl('start').setValue(this.start);
      }
    }
    const currentEndValue = changes.end?.currentValue;
    const previousEndValue = changes.end?.previousValue;
    if (!!currentEndValue && currentEndValue != previousEndValue) {
      if (this.endTime != this.end) {
        this.getControl('end').setValue(this.end);
      }
    }
  }

  private getOptions(): Time[] {
    let values: TimeValue[];
    switch (this.timeGap) {
      case 15:
        values = qurterTimeValues;
        break;
      case 30:
        values = timeValues;
        break;
      case 60:
        values = this.is24Hour ? fullTime24hValues : fullTimeValues;
        break;
      default:
        values = timeValues;
        break;
    }
    return [...values].map((x: TimeValue) => {
      return { value: x.timeValue };
    });
  }

  private createForm(): void {
    let emitEvent: boolean;
    if (!this.start && !this.end) {
      if (this.is24Hour) {
        this.start = this.options[0].value;
        const value = this.options.getLastItem().value;
        this.end = value.split(':')[0] + ':59';
      } else {
        this.start = this.moment().set('hour', 8).set('minute', 0).format(this.timeFormat);
        this.end = this.moment().set('hour', 17).set('minute', 0).format(this.timeFormat);
      }
      emitEvent = true;
    }
    this.form = this.formBuilder.group({
      start: [this.start],
      end: [this.end]
    });
    if (emitEvent) {
      const to = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        clearTimeout(to);
        this.onChange('start');
      });
    } else {
      this.updateEndTimes();
    }
  }

  getControl(key: string): FormControl {
    return this.form?.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key)?.value;
  }

  onChange(key?: string): void {
    this.error = this.hasError();
    if (key == 'start') {
      this.updateEndTimes();
    }
    const event: any = {
      startTime: this.startTime,
      endTime: this.endTime,
      error: this.error
    };
    this.change$ && this.change$.emit(event);
  }

  private hasError(): boolean {
    if (!this.form) return false;
    const startTime = this.moment(this.startTime, this.timeFormat).format(DATE_TIME_FORMAT);
    const endTime = this.moment(this.endTime, this.timeFormat).format(DATE_TIME_FORMAT);
    return this.moment(startTime).isAfter(endTime);
  }

  private updateEndTimes(): void {
    if (!this.options) return;
    this.endTimes = [];
    const startTime = this.moment(this.startTime, this.timeFormat).format(DATE_TIME_FORMAT);
    const length = this.options.length;
    for (let i = 0; i < length; i++) {
      let value = this.options[i].value;
      if (this.is24Hour) {
        value = value.split(':')[0] + ':59';
        const time = this.moment(value, this.timeFormat).format(DATE_TIME_FORMAT);
        const valid = this.moment(time).isAfter(startTime);
        this.endTimes.push({ value, disabled: !valid });
      }
      else {
        const time = this.moment(value, this.timeFormat).format(DATE_TIME_FORMAT);
        const valid = this.moment(time).isAfter(startTime);
        if (valid) {
          this.endTimes.push({ value });
        }
      }
    }
  }

}

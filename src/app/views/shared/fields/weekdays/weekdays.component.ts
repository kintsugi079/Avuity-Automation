import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import moment from 'moment';
import { Base } from '../../../../commons/base';
import { DateRange } from '../../../../commons/dates';
import { Weekday } from '../../../../commons/days';
import { ToastService } from '../../../../services/toast/toast.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'weekdays',
  templateUrl: './weekdays.component.html',
  styleUrls: ['./weekdays.component.scss'],
  standalone: true,
  imports: [CommonModule, MatFormFieldModule]
})
export class WeekdaysComponent extends Base implements OnInit, OnChanges {

  @Output('modelChange') change$ = new EventEmitter<any>();

  @Output('init') init$ = new EventEmitter<Weekday[]>();

  @Output('error') error$ = new EventEmitter<boolean>();

  @Input() model!: FormControl | string[];

  @Input() label?: string;

  @Input() dateRange?: DateRange;

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('numberValue') set _numberValue(value: any) {
    this.numberValue = coerceBooleanProperty(value);
  }

  @Input('oneBasedList') set _oneBasedList(value: any) {
    this.oneBasedList = coerceBooleanProperty(value);
  }

  required: boolean;

  numberValue: boolean;

  oneBasedList: boolean; // 1-based weekdays list

  selection: string[] = [];

  weekdayList: Weekday[];

  constructor(private toast: ToastService) {
    super();
  }

  ngOnInit(): void {
    this.weekdayList = this.getWeekdayList();
    this.init$.emit(this.weekdayList);
    const model = this.model;
    if (model instanceof FormControl) {
      this.setSelection(model.value);
      this.addSubscription(model.valueChanges.subscribe(value => {
        this.setSelection(value);
      }));
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!(this.model instanceof FormControl)) {
      const currentValue = changes.model?.currentValue;
      const previousValue = changes.model?.previousValue;
      if (currentValue != previousValue) {
        this.setSelection(this.model);
      }
    }
    if (this.required) {
      this.checkWeekdaysWithinRange();
    }
  }

  private setSelection(value: string[]): void {
    this.selection = value ? [...value] : [];
  }

  getStyle(day: Weekday): { [key: string]: string } {
    const style = {};
    const selected = (this.selection || []).includes(day.value);
    style['background-color'] = selected ? '#ddffee' : '#f2f2f2';
    style['border'] = selected ? '2px solid #38e38d' : '2px solid #f2f2f2';
    return style;
  }

  private getWeekdayList(): Weekday[] {
    let weekdays: Weekday[];
    if (this.oneBasedList) {
      weekdays = [
        { label: 'Sun', value: '7' },
        { label: 'Mon', value: '1' },
        { label: 'Tue', value: '2' },
        { label: 'Wed', value: '3' },
        { label: 'Thu', value: '4' },
        { label: 'Fri', value: '5' },
        { label: 'Sat', value: '6' }
      ];
    } else {
      weekdays = [
        { label: 'Sun', value: '6' },
        { label: 'Mon', value: '0' },
        { label: 'Tue', value: '1' },
        { label: 'Wed', value: '2' },
        { label: 'Thu', value: '3' },
        { label: 'Fri', value: '4' },
        { label: 'Sat', value: '5' }
      ];
    }
    if (this.numberValue) {
      weekdays = weekdays.map(x => {
        return {
          label: x.label,
          value: +x.value
        };
      });
    }
    return weekdays;
  }

  private emitSelectionChanged(): void {
    this.change$.emit(this.selection);
  }

  toggle(day: Weekday): void {
    const value = day.value;
    const selection = this.selection;
    const i = selection.indexOf(value);
    if (i > -1) {
      selection.splice(i, 1);
      if (this.required) {
        const error = selection.length == 0;
        this.error$.emit(error);
        if (error) {
          return;
        }
      }
    } else {
      selection.push(value);
      selection.sort((a: any, b: any) => a - b);
    }
    const model = this.model;
    if (model instanceof FormControl) {
      model.markAsDirty();
      model.setValue([...selection]);
    }
    this.emitSelectionChanged();
    if (this.required) {
      this.checkWeekdaysWithinRange();
    }
  }

  private checkWeekdaysWithinRange(): void {
    if (!this.dateRange || !this.weekdayList) {
      return;
    }
    const list = this.getDaysBetweenDates(this.dateRange.from, this.dateRange.to);
    const days = list.filter(x => this.selection.includes(x));
    const count = days.length;
    const error = count == 0;
    this.error$.emit(error);
    if (error) {
      const message: string = 'Please select weekdays that are included in the date selection';
      this.toast.showSnackbar(message);
    }
  }

  getDaysBetweenDates(startDate: string, endDate: string): string[] {
    const start = moment(startDate);
    const end = moment(endDate);
    const dates = [];
    while (start.isSameOrBefore(end)) {
      const weekday = this.weekdayList.find(day => day.label == start.format('ddd')).value;
      dates.push(weekday);
      start.add(1, 'days');
    }
    return dates;
  }

}

import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { BaseMoment } from '../../../../../commons/base.moment';
import { DateRange, DatesSelection } from '../../../../../commons/dates';
import { focusElement } from '../../../../../utils/utils';

@Component({
  standalone: false,
  selector: 'mat-date-range',
  templateUrl: './date-range.component.html',
  styleUrls: ['./date-range.component.scss']
})
export class DateRangeComponent extends BaseMoment implements OnInit, OnChanges {

  private readonly _ranges: any = {
    'Last Week': [
      this.dayjs().subtract(1, 'weeks').startOf('week'),
      this.dayjs().subtract(1, 'weeks').endOf('week')
    ],
    'Last Month': [
      this.dayjs().subtract(1, 'month').startOf('month'),
      this.dayjs().subtract(1, 'month').endOf('month')
    ],
    'Last 3 Months': [
      this.dayjs().subtract(3, 'month').startOf('month'),
      this.dayjs().subtract(1, 'month').endOf('month')
    ]
  };

  @Output('modelChange') change$ = new EventEmitter<DatesSelection>();

  @Output('error') error$ = new EventEmitter<boolean>();

  @Input() model!: DateRange;

  @Input() selection!: DatesSelection;

  @Input() label?: string;

  @Input() placeholder?: string = 'Select date range';

  @Input() isCustomDate?: (date: any) => any = (_date: any) => { };

  @Input() isInvalidDate?: (date: any) => any = (_date: any) => { };

  @Input() ranges: any = this._ranges;

  @Input() dateLimit: number;

  @Input('readonly') set _readonly(value: any) {
    this.readonly = coerceBooleanProperty(value);
  }

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('noRanges') set _noRanges(value: any) {
    this.noRanges = coerceBooleanProperty(value);
  }

  @Input('hideCalendars') set _hideCalendars(value: any) {
    this.hideCalendars = coerceBooleanProperty(value);
  }

  @Input('showRangeLabelOnInput') set _showRangeLabelOnInput(value: any) {
    this.showRangeLabelOnInput = coerceBooleanProperty(value);
  }

  @Input('emitInitial') set _emitInitial(value: any) {
    this.emitInitial = coerceBooleanProperty(value);
  }

  readonly: boolean;

  disabled: boolean;

  required: boolean;

  noRanges: boolean;

  hideCalendars: boolean;

  showRangeLabelOnInput: boolean;

  emitInitial: boolean;

  focused: boolean;

  error: boolean; // invalid date format or invalid date range

  private _rangeClicked: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {
    if (this.noRanges) {
      this.ranges = {};
    }
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.model) {
      // Reset error status
      this.error = false;
      this.error$.emit(false);
      // TODO: might need to validate date from model
    }
  }

  rangeClicked(event: any): void {
    this.model.label = event.label;
    this._rangeClicked = true;
  }

  onChange(event: any): void {
    if (event.startDate) {
      this.error = false;
      this.error$.emit(false);
      this.model.from = event.startDate.format('YYYY-MM-DD');
      this.model.to = event.endDate.format('YYYY-MM-DD');
      if (this._rangeClicked) {
        event.label = this.model.label;
        delete this._rangeClicked;
      }
      this.change$.emit(event);
    } else if (this.emitInitial) {
      this.change$.emit(event);
    }
  }

  open(element: HTMLElement): void {
    const event = new MouseEvent('click', {
      'view': window,
      'bubbles': true,
      'cancelable': false
    });
    focusElement(element, () => {
      element.dispatchEvent(event);
    });
  }

  onFocus(): void {
    this.focused = true;
  }

  onBlur(): void {
    this.focused = false;
  }

  onInput(event: any): void {
    this.validate(event);
  }

  private validate(event: any): void {
    const dates = event.target.value.split(' to '); // MHK NOTE: improvement needed
    if (dates?.length == 2) {
      this.error = false;
      const startDate = this.dayjs(dates[0]);
      const endDate = this.dayjs(dates[1]);
      if (!startDate.isValid() || !endDate.isValid()) {
        this.error = true;
      } else if (endDate.isBefore(startDate)) {
        this.error = true;
      } else if (endDate.isAfter(this.dayjs())) {
        this.error = true;
      }
      this.error$.emit(this.error);
      if (this.error) {
        return;
      }
      this.model.from = startDate.format('YYYY-MM-DD');
      this.model.to = endDate.format('YYYY-MM-DD');
      this.change$.emit({ startDate, endDate });
    }
  }

}

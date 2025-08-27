import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Base } from '../../../../../commons/base';
import { isUndefined } from '../../../../../utils/utils';
import { SelectOption } from '../../../models/options';

@Component({
  standalone: true,
  selector: 'mat-single-select',
  templateUrl: './single-select.component.html',
  styleUrls: ['./single-select.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule
  ]
})
export class MatSingleSelectComponent extends Base implements OnChanges {

  @Output('modelChange') change$ = new EventEmitter<any>();

  options: SelectOption[]; // all

  @Input('options') set _options(options: any[]) {
    this.options = (options || []).map(x => new SelectOption(x));
  }

  @Input() model!: FormControl;

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input() labelKey?: string;

  @Input() valueKey?: string;

  @Input() optionDisabled?: any;

  @Input() styles: { [key: string]: string } = {};

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('optionLabel') set _optionLabel(value: any) {
    this.optionLabel = coerceBooleanProperty(value);
  }

  @Input('hideVoidOption') set _hideVoidOption(value: any) {
    this.hideVoidOption = coerceBooleanProperty(value);
  }

  @Input('showIcon') set _showIcon(value: any) {
    this.showIcon = coerceBooleanProperty(value);
  }

  @Input('showCount') set _showCount(value: any) {
    this.showCount = coerceBooleanProperty(value);
  }

  @Input('rounded') set _rounded(value: any) {
    this.rounded = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  optionLabel: boolean; // show option label only

  hideVoidOption: boolean;

  showIcon: boolean;

  showCount: boolean;

  rounded: boolean = true;

  get value(): any {
    return this.model?.value;
  }

  get hasValue(): boolean {
    return !isUndefined(this.value);
  }

  constructor() {
    super();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.model?.currentValue;
    const previousValue = changes.model?.previousValue;
    if (currentValue && currentValue != previousValue) {
      this.addSubscription(this.model.valueChanges.subscribe(value => {
        this.change$.emit(value);
      }), 'modelChangeSub');
    }
    if (this.model) {
      if (this.disabled) {
        this.model.disable({ emitEvent: false });
      } else if (!this.model.enabled) {
        this.model.enable({ emitEvent: false });
      }
    }
  }

  getOptionTxt(option: SelectOption): string {
    if (this.optionLabel) {
      return this.getLabel(option);
    }
    return `${this.getValue(option)} - ${this.getLabel(option)}`;
  }

  isOptionDisabled(option: SelectOption): boolean {
    return this.optionDisabled ? this.optionDisabled(option.data) : false;
  }

  getValue(option: SelectOption): string {
    return option ? option.getValue(this.valueKey) : undefined;
  }

  getLabel(option: SelectOption): string {
    return option ? option.getValue(this.labelKey) : '';
  }

  optionTxt(value: any): string {
    const option = this.options.find(x => this.getValue(x) == value);
    return option ? this.getOptionTxt(option) : '';
  }

  optionIcon(value: any): string | undefined {
    const option = this.options.find(x => this.getValue(x) == value);
    return option?.icon;
  }

}

import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Base } from '../../../../../commons/base';
import { SelectOption } from '../../../models/options';
import { MatSelectAllComponent } from '../select-all/select-all.component';

@Component({
  selector: 'mat-multi-select',
  templateUrl: './multi-select.component.html',
  styleUrls: ['./multi-select.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSelectAllComponent
  ]
})
export class MatMultiSelectComponent extends Base implements AfterViewInit, OnChanges {

  @Output('modelChange') change$ = new EventEmitter<any>();

  @Output('selectionChange') selectionChange$ = new EventEmitter<any>();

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

  @Input() allSelectedText?: string = 'All';

  @Input() height?: string;

  @Input('showSelectAllOption') set _showSelectAllOption(value: any) {
    this.showSelectAllOption = coerceBooleanProperty(value);
  }

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('optionLabel') set _optionLabel(value: any) {
    this.optionLabel = coerceBooleanProperty(value);
  }

  showSelectAllOption: boolean = true;

  disabled: boolean;

  required: boolean;

  optionLabel: boolean; // show option label only

  ids: string[] = []; // all

  get selection(): any[] {
    return this.model?.value || [];
  }

  get count(): number {
    return this.selection?.length;
  }

  get selectionTxt(): string | undefined {
    const selection = this.selection;
    const count = selection?.length;
    const total = this.options?.length;
    if (count && total) {
      if (count == total) {
        return this.allSelectedText;
      }
      const found = this.options.find(x => this.getValue(x) == selection[0]);
      return this.getLabel(found);
    }
    return undefined;
  }

  constructor() {
    super();
  }

  ngAfterViewInit(): void {
    if (this.model) {
      this.addSubscription(this.model.valueChanges.subscribe(value => {
        if (value) this.change$.emit(value);
      }));
    }
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.model) {
      if (this.disabled) {
        this.model.disable({ emitEvent: false });
      } else if (!this.model.enabled) {
        this.model.enable({ emitEvent: false });
      }
    }
    if (this.options?.length) {
      this.ids = this.options.map(x => this.getValue(x));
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

  onChange(event: any): void {
    this.selectionChange$.emit(event);
  }

}

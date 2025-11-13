import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteModule, MatAutocompleteSelectedEvent, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { Base } from '../../../../../commons/base';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { DeviceService } from '../../../../../services/device/device.service';
import { SelectOption } from '../../../models/options';

@Component({
  standalone: true,
  selector: 'mat-search-select',
  templateUrl: './search-select.component.html',
  styleUrls: ['./search-select.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ]
})
export class MatSearchSelectComponent extends Base implements OnChanges, AfterViewInit {

  @Output('modelChange') change$ = new EventEmitter<any>();

  @ViewChild(MatAutocompleteTrigger) trigger!: MatAutocompleteTrigger;

  @ViewChild('auto', { read: MatAutocomplete }) private auto!: MatAutocomplete;

  private options: SelectOption[]; // all

  @Input('options') set _options(options: any[]) {
    this.options = (options || []).map(x => new SelectOption(x));
  }

  @Input() model!: FormControl;

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input() labelKey?: string;

  @Input() valueKey?: string;

  @Input() displayTxt?: string;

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

  @Input('requireSelection') set _requireSelection(value: any) {
    this.requireSelection = coerceBooleanProperty(value);
  }

  @Input('skipEmitInitial') set _skipEmitInitial(value: any) {
    this.skipEmitInitial = coerceBooleanProperty(value);
  }

  @Input('lazyLoaded') set _lazyLoaded(value: any) {
    this.lazyLoaded = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  optionLabel: boolean; // show option label only

  requireSelection: boolean;

  skipEmitInitial: boolean;

  lazyLoaded: boolean;

  focused: boolean;

  private hasSelection: boolean;

  private ids: any[] = []; // all

  filteredOptions: SelectOption[];

  isMobileDevice: boolean;

  get value(): any {
    return this.model?.value;
  }

  get canClear(): boolean {
    return !this.disabled && !!this.value;
  }

  get activateFirst(): boolean {
    return !this.disabled && !this.hasSelection && !!this.value;
  }

  constructor(private device: DeviceService) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngAfterViewInit(): void {
    if (this.model) {
      const value = this.value;
      if (!this.skipEmitInitial && value) {
        const to = setTimeout(() => {
          if (this.isDestroyed) {
            return;
          }
          clearTimeout(to);
          this.change$.emit(value);
        });
      }
      this.addSubscription(this.model.valueChanges.subscribe(value => {
        const isSelection = this.options?.length && this.options.find(x => this.getValue(x) == value);
        if (isSelection) {
          return;
        }
        this.hasSelection = false;
        this.filterFn(value);
        let errors = this.model.errors;
        if (!value) {
          if (errors?.invalid) {
            errors.invalid = undefined;
          }
          this.change$.emit(null);
        } else {
          errors = errors || {};
          errors.invalid = true;
          this.model.setErrors(errors);
        }
      }));
      if (this.requireSelection) {
        this.addSubscription(this.trigger.panelClosingActions.subscribe(e => {
          if (!e?.source) {
            this.model.setValue('');
            this.trigger.closePanel();
          }
        }));
      }
    }
    this.addSubscription(this.auto.opened.subscribe(() => {
      const options = this.auto.options;
      const value = this.value;
      if (!options?.length || !value) {
        return;
      }
      const option: MatOption = options.find(x => x.value == value);
      const el = document.getElementById(option?.id);
      el && el.scrollIntoView();
    }));
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.model) {
      if (this.disabled) {
        this.model.disable({ emitEvent: false });
      } else if (!this.model.enabled) {
        this.model.enable({ emitEvent: false });
      }
      this.hasSelection = !!this.value;
    }
    this.filteredOptions = this.options || [];
    if (this.options?.length) {
      this.ids = this.options.map(x => this.getValue(x));
      if (this.model && !this.lazyLoaded) {
        // Set value to update display function
        this.model.setValue(this.value, { emitEvent: false });
      }
    }
  }

  displayFn(id: string): string | undefined {
    if (!id) {
      return undefined;
    }
    if (!this.options?.length) {
      return id == this.value ? this.displayTxt : undefined;
    }
    const found = this.options.find(x => this.getValue(x) == id);
    return found ? this.getOptionTxt(found) : undefined;
  }

  private filterFn(value: any): void {
    this.filteredOptions = this.filter(value);
  }

  private filter(value: string): SelectOption[] {
    const options = this.options;
    if (!value || !options?.length) {
      return options || [];
    }
    const keys: string[] = [this.valueKey, this.labelKey];
    let txt: string = value;
    if (value && this.ids.includes(value)) {
      txt = '';
    }
    const filter = txt ? txt.toString().toLowerCase() : txt;
    return options.filter((x: SelectOption) => {
      return keys.some((k: string) => {
        const txt = x.getValue(k);
        return txt && txt.toString().toLowerCase().includes(filter);
      });
    });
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

  selected(event: MatAutocompleteSelectedEvent): void {
    this.hasSelection = true;
    this.model.setErrors(null); // on selection clear errors
    const value = event.option.value;
    this.change$.emit(value);
  }

  clearField(): void {
    this.focused = true;
    this.model.setValue('');
    this.model.markAsDirty();
  }

  onFocus(): void {
    this.focused = true;
  }

  onBlur(): void {
    this.focused = false;
  }

}

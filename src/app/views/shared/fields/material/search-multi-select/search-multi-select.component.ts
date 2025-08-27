import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MatAutocomplete,
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
  MatAutocompleteTrigger
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { debounceTime } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { focusElement } from '../../../../../utils/utils';
import { Option } from '../../../models/options';
import { MatSelectAllComponent } from '../select-all/select-all.component';

import '../../../../../utils/ext';

@Component({
  standalone: true,
  selector: 'mat-search-multi-select',
  templateUrl: './search-multi-select.component.html',
  styleUrls: ['./search-multi-select.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectAllComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ]
})
export class MatSearchMultiSelectComponent extends Base implements OnChanges, AfterViewInit {

  readonly separatorKeysCodes: number[] = [ENTER, COMMA];

  @ViewChild(MatAutocompleteTrigger) trigger!: MatAutocompleteTrigger;

  @ViewChild('auto', { read: MatAutocomplete }) private auto!: MatAutocomplete;

  @ViewChild('inputField') inputField: ElementRef<HTMLInputElement>;

  @Input() options: Option[]; // all

  @Input() control!: FormControl;

  @Input() model!: any[]; // selections

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input('showSelectAllOption') set _showSelectAllOption(value: any) {
    this.showSelectAllOption = coerceBooleanProperty(value);
  }

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('clearAll') set _clearAll(value: any) {
    this.clearAll = coerceBooleanProperty(value);
  }

  @Input('hideVoidOption') set _hideVoidOption(value: any) {
    this.hideVoidOption = coerceBooleanProperty(value);
  }

  showSelectAllOption: boolean = true;

  disabled: boolean;

  required: boolean;

  clearAll: boolean;

  hideVoidOption: boolean;

  focused: boolean;

  ids: string[] = [];

  selection: Option[] = [];

  filteredOptions: Option[];

  inputControl = new FormControl();

  get filterTxt(): string {
    return this.inputControl.value;
  }

  get canClear(): boolean {
    if (this.disabled) {
      return false;
    }
    if (this.clearAll) {
      return !!this.selection.length || !!this.filterTxt;
    }
    return !!this.filterTxt;
  }

  constructor() {
    super();
  }

  ngAfterViewInit(): void {
    this.addSubscription(this.inputControl.valueChanges
      .pipe(debounceTime(200))
      .subscribe(value => {
        this.filterFn(value);
      }));

    this.addSubscription(this.auto.opened.subscribe(() => {
      const options = this.auto.options;
      if (!options?.length || !this.selection?.length) {
        return;
      }
      const last = this.selection.getLastItem();
      const option: MatOption = options.find(x => x.value == last);
      const el = document.getElementById(option?.id);
      el && el.scrollIntoView();
    }));
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.disabled) {
      this.inputControl.disable({ emitEvent: false });
    } else if (!this.inputControl.enabled) {
      this.inputControl.enable({ emitEvent: false });
    }
    if (this.options) {
      this.filterFn('');
      this.setSelections();
    }
  }

  private setSelections(): void {
    if (this.model) {
      this.selection = this.options.filter(x => this.model.includes(x.value));
    }
  }

  private filterFn(value: any): void {
    this.filteredOptions = this.filter(value);
    this.ids = this.filteredOptions.map(x => x.value);
  }

  private filter(value: string): Option[] {
    const options = this.options;
    const txt = (value || '').trim();
    if (!txt || !options?.length) {
      return options || [];
    }
    return options.filter(x => (x.name || '').containsIgnoreCase(txt));
  }

  private clearFilter(): void {
    this.inputField.nativeElement.value = '';
    this.inputControl.setValue(null);
  }

  private updateModel(): void {
    const ids = this.selection.map(x => x.value);
    this.control.setValue([...ids]);
    this.control.markAsDirty();
  }

  isSelected(option: Option): boolean {
    return this.selection.includes(option);
  }

  remove(option: Option): void {
    this.trigger.closePanel();
    const index = this.selection.indexOf(option);
    if (index >= 0) {
      this.selection.splice(index, 1);
      this.updateModel();
    }
  }

  onFocus(): void {
    this.focused = true;
  }

  onBlur(): void {
    this.focused = false;
  }

  selected(event: MatAutocompleteSelectedEvent): void {
    const value = event.option.value as Option;
    if (!value) {
      this.selection.clear();
    } else if (this.isSelected(value)) {
      this.selection.remove(value);
    } else {
      this.selection.push(value);
    }
    this.updateModel();
    this.clearFilter();
  }

  clearField(): void {
    if (this.clearAll) {
      this.selection.clear();
      this.updateModel();
    }
    this.clearFilter();
  }

  onSelectAll(): void {
    focusElement(this.inputField.nativeElement, () => this.trigger.closePanel());
  }

}

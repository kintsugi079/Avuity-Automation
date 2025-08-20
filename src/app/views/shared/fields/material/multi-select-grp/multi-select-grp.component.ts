import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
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
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { debounceTime } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { copy } from '../../../../../utils/copy';
import { focusElement } from '../../../../../utils/utils';
import { Option, OptionGroup } from '../../../models/options';

import '../../../../../utils/ext';

@Component({
  selector: 'mat-multi-select-grp',
  templateUrl: './multi-select-grp.component.html',
  styleUrls: ['./multi-select-grp.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ]
})
export class MatMultiSelectGrpComponent extends Base implements AfterViewInit, OnChanges {

  readonly separatorKeysCodes: number[] = [ENTER, COMMA];

  @ViewChild(MatAutocompleteTrigger) trigger!: MatAutocompleteTrigger;

  @ViewChild('auto', { read: MatAutocomplete }) private auto!: MatAutocomplete;

  @ViewChild('inputField') inputField: ElementRef<HTMLInputElement>;

  @Output('focused') focus$ = new EventEmitter<void>();

  @Input() groups: OptionGroup[];

  @Input() control!: FormControl;

  @Input() model!: any[]; // selections

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input() filterCriteria?: 'simple' | 'deep';

  @Input() optionDisabled?: any; // function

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

  disabled: boolean;

  required: boolean;

  clearAll: boolean;

  hideVoidOption: boolean;

  focused: boolean;

  selection: Option[] = [];

  filteredGroups: OptionGroup[];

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
      const el = document.getElementById(option?.group?._labelId);
      el && el.scrollIntoView();
    }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.disabled) {
      this.inputControl.disable({ emitEvent: false });
    } else if (!this.inputControl.enabled) {
      this.inputControl.enable({ emitEvent: false });
    }
    if (this.groups?.length) {
      this.filterFn('');
      const currentValue = changes.model?.currentValue;
      const previousValue = changes.model?.previousValue;
      if (!!currentValue && currentValue != previousValue) {
        if (!previousValue && !currentValue.length) {
          return;
        }
        this.setSelections();
      }
    }
  }

  private setSelections(): void {
    if (this.model) {
      this.selection = this.groups
        .reduce((acc: Option[], one) => acc.concat(one.options), [])
        .filter(x => this.model.includes(x.value));
    }
  }

  private filterFn(value: any): void {
    this.filteredGroups = this.filter(value);
  }

  private filter(value: string): OptionGroup[] {
    const groups = this.groups;
    const txt = (value || '').trim();
    if (!txt || !groups?.length) {
      return groups || [];
    }
    if (this.filterCriteria == 'deep') {
      const grps = copy(groups);
      grps.forEach((x: OptionGroup) => {
        x.options = x.options.filter(x => (x.name || '').containsIgnoreCase(txt))
      });
      return grps.filter((x: OptionGroup) => !!x.options.length);
    }
    return groups.filter(x => {
      return (x.name || '').containsIgnoreCase(txt)
        || x.options.some(x => (x.name || '').containsIgnoreCase(txt));
    });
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
    this.focus$.emit();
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

  isOptionDisabled(option: Option): boolean {
    if (option.disabled) {
      return true;
    }
    return this.optionDisabled ? this.optionDisabled(option) : false;
  }

  isGroupDisabled(group: OptionGroup): boolean {
    if (group.disabled) {
      return true;
    }
    const options = group.options || [];
    const length = options.length;
    return !length || length == options.filter(x => this.isOptionDisabled(x)).length;
  }

  isGroupChecked(group: OptionGroup): boolean {
    const options = group.options || [];
    const length = options.length;
    return !!length && options.every(x => this.selection.includes(x));
  }

  isGroupPartiallySelected(group: OptionGroup): boolean {
    const options = group.options || [];
    const length = options.length;
    const array = options.filter(x => this.selection.includes(x));
    return array.length ? array.length < length : false;
  }

  toggleGroupSelection(change: MatCheckboxChange, group: OptionGroup): void {
    if (change.checked) {
      const options = group.options.filter(x => !x.disabled && !this.isSelected(x));
      this.selection.push(...options);
    } else {
      const options = group.options.filter(x => this.isSelected(x));
      options.forEach(x => this.selection.remove(x));
    }
    this.updateModel();
    this.clearFilter();
    focusElement(this.inputField.nativeElement, () => this.trigger.closePanel());
  }

}

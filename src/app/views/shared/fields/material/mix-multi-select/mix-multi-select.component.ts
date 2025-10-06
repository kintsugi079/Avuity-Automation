import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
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
import { MatChipsModule } from '@angular/material/chips';
import { MatOption } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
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
  selector: 'mat-mix-multi-select',
  templateUrl: './mix-multi-select.component.html',
  styleUrls: ['./mix-multi-select.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DragDropModule,
    MatAutocompleteModule,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectAllComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ]
})
export class MatMixMultiSelectComponent extends Base implements AfterViewInit, OnChanges {

  readonly separatorKeysCodes: number[] = [ENTER, COMMA];

  @ViewChild(MatAutocompleteTrigger) trigger!: MatAutocompleteTrigger;

  @ViewChild('auto', { read: MatAutocomplete }) private auto!: MatAutocomplete;

  @ViewChild('inputField') inputField: ElementRef<HTMLInputElement>;

  @Output('modelChange') change$ = new EventEmitter<any>();

  @Output('message') message$ = new EventEmitter<string>();

  @Input() options!: Option[]; // all grouped by options

  @Input() allOptions!: Option[]; // all options

  @Input() control!: FormControl;

  @Input() max?: number;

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

  showSelectAllOption: boolean; // by default off

  disabled: boolean;

  required: boolean;

  focused: boolean;

  ids: string[] = [];

  selection: Option[] = []; // selected options (mix selection)

  filteredOptions: Option[];

  inputControl = new FormControl();

  get filterTxt(): string {
    return this.inputControl.value;
  }

  get maxReached(): boolean {
    if (!this.max) {
      return false;
    }
    const length = this.selection.length;
    if (length < this.max) {
      return false;
    }
    return true;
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

    this.addSubscription(this.control.valueChanges.subscribe(value => {
      this.change$.emit(value);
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
    if (this.control && this.allOptions) {
      const value = this.control.value || [];
      this.selection = this.allOptions.filter(x => value.includes(x.value));
    }
  }

  private filterFn(value: any): void {
    this.filteredOptions = this.filter(value);
    if (this.showSelectAllOption) {
      this.ids = this.filteredOptions.map(x => x.value);
    }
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
    if (this.inputField?.nativeElement) {
      this.inputField.nativeElement.value = '';
    }
    this.inputControl.setValue(null);
  }

  private updateModel(): void {
    const ids = this.selection.map(x => x.value);
    this.control.setValue([...ids]);
    this.control.markAsDirty();
  }

  isSelected(option: Option): boolean {
    const ids = this.selection.map(x => x.value);
    return ids.includes(option.value);
  }

  onChipClick(): void {
    if (this.inputField?.nativeElement) {
      this.inputField.nativeElement.focus();
    }
  }

  remove(option: Option): void {
    const index = this.selection.findIndex(x => x.value == option.value);
    if (index >= 0) {
      this.selection.splice(index, 1);
      this.updateModel();
    }
    if (this.inputField == null) {
      const to = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        clearTimeout(to);
        this.retainFocus();
      }, 100);
    } else {
      this.retainFocus();
    }
  }

  onFocus(): void {
    this.focused = !this.maxReached;
  }

  onBlur(): void {
    this.focused = false;
  }

  selected(event: MatAutocompleteSelectedEvent): void {
    const value = event.option.value as Option;
    if (!value) {
      this.selection.clear();
    } else if (this.isSelected(value)) {
      this.clearFilter();
      return;
    } else {
      if (this.maxReached) {
        this.clearFilter();
        this.message$.emit('max');
        return;
      }
      this.selection.push(value);
    }
    this.clearFilter();
    this.updateModel();
  }

  // TODO: add max restriction
  onSelectAll(): void {
    this.setSelections();
    this.retainFocus();
  }

  private retainFocus(): void {
    focusElement(this.inputField?.nativeElement, () => this.trigger.closePanel());
  }

  drop(event: CdkDragDrop<Option[]>): void {
    moveItemInArray(this.selection, event.previousIndex, event.currentIndex);
    this.updateModel();
  }

}

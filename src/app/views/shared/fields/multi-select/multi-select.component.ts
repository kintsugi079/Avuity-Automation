import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import {
  Component, ElementRef, EventEmitter, Input, OnChanges,
  Output, QueryList, SimpleChanges, ViewChild, ViewChildren
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, IonPopover } from '@ionic/angular';
import { Base } from '../../../../commons/base';
import { uid } from '../../../../utils/utils';
import { SelectOption } from '../../models/options';

enum TriggerDisplay {
  Normal = 'normal',
  Custom = 'custom',
}

@Component({
  standalone: true,
  selector: 'multi-select',
  templateUrl: './multi-select.component.html',
  styleUrls: ['./multi-select.component.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule
  ]
})
export class MultiSelectComponent extends Base implements OnChanges {

  @ViewChildren('listItem', { read: ElementRef }) listItems!: QueryList<ElementRef>;

  @ViewChild('popover') ionPopover!: IonPopover;

  @Output('change') change$ = new EventEmitter<any[]>();

  options: SelectOption[];

  @Input('options') set _options(options: any[]) {
    this.options = (options || []).map(x => new SelectOption(x));
  }

  @Input() model?: any[]; // selections

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input() allSelectedText?: string = 'All';

  @Input() selectAllText?: string = 'Select All';

  @Input() labelKey?: string;

  @Input() valueKey?: string;

  @Input() mode: TriggerDisplay = TriggerDisplay.Custom;

  @Input() optionDisabled?: any;

  @Input('showSelectAllOption') set _showSelectAllOption(value: any) {
    this.showSelectAllOption = coerceBooleanProperty(value);
  }

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  showSelectAllOption: boolean = true;

  disabled: boolean;

  required: boolean;

  isOpen: boolean = false;

  private _triggerId: string = '';

  private selecAllCheckboxFocused: boolean;

  private get selections(): SelectOption[] {
    return this.count ? this.options.filter(x => x.checked) : [];
  }

  get triggerId(): string {
    return this.disabled ? undefined : this._triggerId;
  }

  get isAllSelected(): boolean {
    return this.count === this.selectionCount;
  }

  get count(): number {
    return this.options?.length || 0;
  }

  get selectionCount(): number {
    return this.selections.length;
  }

  get normalTriggerDislay(): boolean {
    return this.mode === TriggerDisplay.Normal;
  }

  get customTriggerDislay(): boolean {
    return this.mode === TriggerDisplay.Custom;
  }

  get showAdditionalText(): boolean {
    return this.customTriggerDislay && this.selectionCount > 1 && this.selectionCount < this.count;
  }

  get triggerText(): string {
    if (!this.selectionCount) {
      return this.placeholder || this.label;
    }
    if (this.normalTriggerDislay) {
      return this.selections.map(x => this.getLabel(x)).join(', ');
    }
    if (this.selectionCount == this.count) {
      return this.allSelectedText;
    }
    const option = this.selections[0];
    return this.getLabel(option);
  }

  constructor() {
    super();
    this._triggerId = uid();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.model?.currentValue;
    const previousValue = changes.model?.previousValue;
    if (!!currentValue && currentValue != previousValue) {
      if (!previousValue && !currentValue.length) {
        return;
      }
      this.setSelections();
    }
  }

  protected onDestroy(): void {
    this.closePopover();
    super.onDestroy();
  }

  private setSelections(): void {
    if (this.selecAllCheckboxFocused) {
      return;
    }
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      if (this.count && !!this.model) {
        this.options
          .filter(x => !this.isOptionDisabled(x))
          .forEach(x => x.checked = this.model.includes(this.getValue(x)));
      }
      this.emitSelectionChanged();
      clearTimeout(to);
    });
  }

  private emitSelectionChanged(): void {
    this.change$.emit(this.selections);
  }

  onFocus(): void {
    this.selecAllCheckboxFocused = true;
  }

  onBlur(): void {
    this.selecAllCheckboxFocused = false;
  }

  isOptionDisabled(option: SelectOption): boolean {
    return this.optionDisabled ? this.optionDisabled(option.data) : false;
  }

  isChecked(option: SelectOption): boolean {
    return option.checked;
  }

  selectAll(event: any): void {
    if (!this.selecAllCheckboxFocused) {
      //return;
    }
    event.stopPropagation();
    const checked = event.detail.checked;
    this.options.filter(x => !this.isOptionDisabled(x)).forEach((x: any) => x.checked = checked);
    if (this.model) {
      this.model.length = 0;
      if (checked) {
        const ids = this.options.filter(x => !this.isOptionDisabled(x)).map((x: any) => this.getValue(x));
        this.model.push(...ids);
      }
    }
    this.emitSelectionChanged();
  }

  getValue(option: SelectOption): string {
    return option.getValue(this.valueKey);
  }

  getLabel(option: SelectOption): string {
    return option ? option.getValue(this.labelKey) : '';
  }

  closePopover(): void {
    if (this.ionPopover) {
      this.ionPopover.dismiss();
    }
  }

  presentPopover(): void {
    if (this.disabled) {
      return;
    }
    this.isOpen = true;
    this.scrollToSelection();
  }

  private scrollToSelection(): void {
    if (this.count < 6) {
      return;
    }
    if (this.isAllSelected) {
      return;
    }
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      try {
        if (this.isOpen && this.listItems.length) {
          const i = this.options.findIndex(x => x.checked);
          if (i < 5) {
            return;
          }
          const el = this.listItems.get(i);
          if (el) {
            const nel = el.nativeElement as HTMLElement;
            nel.scrollIntoView();
          }
        }
      } finally {
        clearTimeout(to);
      }
    });
  }

  onChange(event: any): void {
    if (this.selecAllCheckboxFocused) {
      //return;
    }
    const checked = event.detail.checked;
    const value = event.detail.value;
    const found = this.options.find(x => this.getValue(x) == value);
    if (!found) {
      return;
    }
    found.checked = checked;
    if (this.model) {
      if (checked) {
        if (!this.model.includes(value)) {
          this.model.push(value);
        }
      } else {
        const index = this.model.indexOf(value);
        this.model.splice(index, 1);
      }
    }
    this.emitSelectionChanged();
  }

}

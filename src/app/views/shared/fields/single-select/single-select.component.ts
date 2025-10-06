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

@Component({
  standalone: true,
  selector: 'single-select',
  templateUrl: './single-select.component.html',
  styleUrls: ['./single-select.component.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule
  ]
})
export class SingleSelectComponent extends Base implements OnChanges {

  @ViewChildren('listItem', { read: ElementRef }) listItems!: QueryList<ElementRef>;

  @ViewChild('popover') ionPopover!: IonPopover;

  @Output('modelChange') change$ = new EventEmitter<any>();

  options: SelectOption[];

  @Input('options') set _options(options: any[]) {
    this.options = (options || []).map(x => new SelectOption(x));
  }

  @Input() model?: any; // selection value

  @Input() label?: string;

  @Input() placeholder?: string;

  @Input() labelKey?: string;

  @Input() valueKey?: string;

  @Input() optionDisabled?: any;

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  selection: SelectOption;

  isOpen: boolean = false;

  private isOpened: boolean;

  private _triggerId: string = '';

  get triggerId(): string {
    return this.disabled ? undefined : this._triggerId;
  }

  get count(): number {
    return this.options?.length || 0;
  }

  constructor() {
    super();
    this._triggerId = uid();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.model?.currentValue !== changes.model?.previousValue) {
      this.setSelection();
    }
  }

  protected onDestroy(): void {
    this.closePopover();
    super.onDestroy();
  }

  private setSelection(): void {
    if (this.getValue(this.selection) == this.model) {
      return;
    }
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const count = this.count;
        if (count) {
          let selection: SelectOption;
          for (let i = 0; i < count; i++) {
            const option = this.options[i];
            option.selected = this.model && (this.model == this.getValue(option));
            if (option.selected) {
              selection = option;
              break;
            }
          }
          this.selection = selection;
          this.emitSelectionChanged();
        }
      } finally {
        clearTimeout(to);
      }
    });
  }

  private emitSelectionChanged(): void {
    this.change$.emit(this.model);
  }

  isOptionDisabled(option: SelectOption): boolean {
    return this.optionDisabled ? this.optionDisabled(option.data) : false;
  }

  isSelected(option: SelectOption): boolean {
    return option.selected;
  }

  getValue(option: SelectOption): string {
    return option ? option.getValue(this.valueKey) : undefined;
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
    if (!this.selection) {
      return;
    }
    const delay = this.isOpened ? 200 : 300;
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      try {
        if (this.isOpen && this.listItems.length) {
          const i = this.options.findIndex(x => x.selected);
          if (i < 5) {
            return;
          }
          const el = this.listItems.get(i);
          if (el) {
            const nel = el.nativeElement as HTMLElement;
            nel.scrollIntoView();
          }
          this.isOpened = true;
        }
      } finally {
        clearTimeout(to);
      }
    }, delay);
  }

  onChange(event: any): void {
    this.isOpen = false;
    const value = event.detail.value;
    const found = this.options.find(x => this.getValue(x) == value);
    if (!found) {
      return;
    }
    if (this.selection) {
      delete this.selection.selected;
    }
    found.selected = true;
    this.selection = found;
    this.model = this.getValue(found);
    this.emitSelectionChanged();
  }

}

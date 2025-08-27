import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  standalone: true,
  selector: 'mat-select-all',
  templateUrl: './select-all.component.html',
  styleUrls: ['./select-all.component.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [MatCheckboxModule]
})
export class MatSelectAllComponent {

  @Input() model!: FormControl;

  @Input() options: any[] = [];

  @Input() text = 'Select All';

  @Output('change') change$ = new EventEmitter<MatCheckboxChange>();

  get isChecked(): boolean {
    const value = this.model?.value;
    const total = this.options?.length;
    return value && total && value.length === total;
  }

  constructor() {
    // Do nothing
  }

  toggleSelection(change: MatCheckboxChange): void {
    this.model.markAsDirty();
    if (change.checked) {
      this.model.patchValue(this.options);
    } else {
      this.model.patchValue([]);
    }
    this.emitSelectionChange(change);
  }

  private emitSelectionChange(change: MatCheckboxChange): void {
    this.change$.emit(change);
  }

}

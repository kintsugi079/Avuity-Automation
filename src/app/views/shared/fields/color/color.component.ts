import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Base } from '../../../../commons/base';

@Component({
  standalone: false,
  selector: 'color-picker',
  templateUrl: './color.component.html',
  styleUrls: ['./color.component.scss']
})
export class ColorComponent extends Base implements OnInit {

  @Output('colorChange') change$ = new EventEmitter<string>();

  @Input() color?: string;

  @Input() control?: FormControl;

  @Input() label?: string;

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {
    if (this.control) {
      this.color = this.control.value;
      this.addSubscription(this.control.valueChanges.subscribe(color => {
        this.color = color;
      }));
    }
  }

  onChange(color: string): void {
    this.change$.emit(color);
    if (this.control) {
      this.control.setValue(color);
      this.control.markAsDirty();
    }
  }

}

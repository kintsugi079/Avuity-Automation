import { inject } from '@angular/core';
import { NgControl } from '@angular/forms';
import { DisableControlDirective } from './disable-control.directive';

describe('DisableControlDirective', () => {
  it('should create an instance', inject((ngControl: NgControl) => {
    const directive = new DisableControlDirective(ngControl);
    expect(directive).toBeTruthy();
  }));
});
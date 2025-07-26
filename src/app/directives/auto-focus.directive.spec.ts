import { ElementRef, inject } from '@angular/core';
import { AutoFocusDirective } from './auto-focus.directive';

describe('AutoFocusDirective', () => {
  it('should create an instance', inject((el: ElementRef) => {
    const directive = new AutoFocusDirective(el);
    expect(directive).toBeTruthy();
  }));
});
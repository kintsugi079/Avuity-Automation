import { ElementRef, inject } from '@angular/core';
import { DelayedHoverDirective } from './delayed-hover.directive';

describe('DelayedHoverDirective', () => {
  it('should create an instance', inject((el: ElementRef) => {
    const directive = new DelayedHoverDirective(el);
    expect(directive).toBeTruthy();
  }));
});
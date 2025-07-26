import { TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { VarDirective } from './ng-var.directive';

describe('VarDirective', () => {
  it('should create an instance', inject((
    templateRef: TemplateRef<any>,
    vcRef: ViewContainerRef
  ) => {
    const directive = new VarDirective(templateRef, vcRef);
    expect(directive).toBeTruthy();
  }));
});
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { FormControl, FormsModule, NgControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { NumberInputDirective } from './number-input.directive';

@Component({
  template: `
  <input #box numberInput/>
  `
})
class MockComponent { }

class MockNgControl {
  get control() { return null; }
}

describe('NumberInputDirective', () => {
  let component: MockComponent;
  let directive: NumberInputDirective;
  let fixture: ComponentFixture<MockComponent>;
  let inputElement: DebugElement;
  let nativeElement: HTMLInputElement;
  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      imports: [
        FormsModule
      ],
      providers: [
        { provide: NgControl, useClass: MockNgControl },
      ],
      declarations: [NumberInputDirective, MockComponent],
    }).createComponent(MockComponent);
    fixture.detectChanges();
    component = fixture.componentInstance;
    inputElement = fixture.debugElement.query(By.directive(NumberInputDirective));
    nativeElement = inputElement.nativeElement as HTMLInputElement;
    directive = inputElement.injector.get(NumberInputDirective);
  });

  it('should create component ', () => {
    expect(component).toBeTruthy();
  });

  it('should add subscription to element for beforeInput and paste ', () => {
    const spyOnKey = spyOn<any>(directive, 'onKey');
    const spyOnPaste = spyOn<any>(directive, 'onPaste');
    const mockBeforeInputEvent = new CustomEvent('beforeinput');
    const mockPasteEvent = new CustomEvent('paste');
    nativeElement.dispatchEvent(mockBeforeInputEvent);
    nativeElement.dispatchEvent(mockPasteEvent);
    expect(spyOnKey).toHaveBeenCalled();
    expect(spyOnPaste).toHaveBeenCalled();
  });

  it('should stop event propagation if input is not a number or decimal point', fakeAsync(() => {
    let mockBeforeInputEvent = new CustomEvent('beforeinput');
    mockBeforeInputEvent['data'] = 't';
    const spyPreventDefault = spyOn(mockBeforeInputEvent, 'preventDefault');
    const spyStopPropagation = spyOn(mockBeforeInputEvent, 'stopPropagation');
    nativeElement.dispatchEvent(mockBeforeInputEvent);
    expect(spyPreventDefault).toHaveBeenCalled();
    expect(spyStopPropagation).toHaveBeenCalled();
  }));

  it('should not stop event propagation if input is a decimal point and fraction property is set to true', fakeAsync(() => {
    directive.fraction = true;
    let mockBeforeInputEvent = new CustomEvent('beforeinput');
    mockBeforeInputEvent['data'] = '.';
    const spyPreventDefault = spyOn(mockBeforeInputEvent, 'preventDefault');
    const spyStopPropagation = spyOn(mockBeforeInputEvent, 'stopPropagation');
    nativeElement.dispatchEvent(mockBeforeInputEvent);
    expect(spyPreventDefault).not.toHaveBeenCalled();
    expect(spyStopPropagation).not.toHaveBeenCalled();
  }));

  it('should allow to paste if pasted data is integer', () => {
    const mockData = '12';
    const mockPasteEvent = new CustomEvent('paste');
    mockPasteEvent['clipboardData'] = { getData: () => mockData };
    const spyPreventDefault = spyOn(mockPasteEvent, 'preventDefault');
    const spyStopPropagation = spyOn(mockPasteEvent, 'stopPropagation');
    nativeElement.dispatchEvent(mockPasteEvent);
    expect(spyPreventDefault).not.toHaveBeenCalled();
    expect(spyStopPropagation).not.toHaveBeenCalled();
  });

  it('should not allow to paste if pasted data is not numeric', () => {
    const spySetPasteError = spyOn<any>(directive, 'setPasteError');
    const mockData = 'ard';
    const mockPasteEvent = new CustomEvent('paste');
    mockPasteEvent['clipboardData'] = { getData: () => mockData };
    const spyPreventDefault = spyOn(mockPasteEvent, 'preventDefault');
    const spyStopPropagation = spyOn(mockPasteEvent, 'stopPropagation');
    nativeElement.dispatchEvent(mockPasteEvent);
    expect(spySetPasteError).toHaveBeenCalled();
    expect(spyPreventDefault).toHaveBeenCalled();
    expect(spyStopPropagation).toHaveBeenCalled();
  });

  it('should allow to paste fractional number if fraction property is set to false ', () => {
    directive.fraction = false;
    const spySetPasteError = spyOn<any>(directive, 'setPasteError');
    const mockData = '10.2';
    const mockPasteEvent = new CustomEvent('paste');
    mockPasteEvent['clipboardData'] = { getData: () => mockData };
    const spyPreventDefault = spyOn(mockPasteEvent, 'preventDefault');
    const spyStopPropagation = spyOn(mockPasteEvent, 'stopPropagation');
    nativeElement.dispatchEvent(mockPasteEvent);
    expect(spySetPasteError).toHaveBeenCalled();
    expect(spyPreventDefault).toHaveBeenCalled();
    expect(spyStopPropagation).toHaveBeenCalled();
  });

  it('should set error on form control when setPasteError is called', () => {
    const spyControl = spyOnProperty(directive['ngControl'], 'control', 'get');
    const mockControl = new FormControl();
    const spySetErrors = spyOn(mockControl, 'setErrors');
    const spyMarkAsTouched = spyOn(mockControl, 'markAsTouched');
    const spyMarkAsDirty = spyOn(mockControl, 'markAsDirty');
    spyControl.and.returnValue(mockControl);
    directive['setPasteError']();
    expect(spySetErrors).toHaveBeenCalledWith({ paste: true });
    expect(spyMarkAsTouched).toHaveBeenCalledWith({ onlySelf: true });
    expect(spyMarkAsDirty).toHaveBeenCalled();
  });

  it('should unsubscribe and delete subscription on ngOnDestroy', () => {
    const spyUnsubscribe = spyOn(directive['subscription'], 'unsubscribe');
    directive.ngOnDestroy();
    expect(spyUnsubscribe).toHaveBeenCalled();
    expect(directive['subscription']).toBeUndefined();
  });

});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { MultiDatePickerPage } from './multi-date-picker.page';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { DeviceService } from '../../../services/device/device.service';
import { PopoverController } from '@ionic/angular';

describe('MultiDatePickerPage', () => {
  let component: MultiDatePickerPage;
  let fixture: ComponentFixture<MultiDatePickerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiDatePickerPage ],
      imports: [
        IonicModule.forRoot(),
        MatDatepickerModule,
        MatNativeDateModule
      ],
      providers: [
        {
          provide: DeviceService,
          useValue: {
            isMobile: () => false
          }
        },
        {
          provide: PopoverController,
          useValue: {
            dismiss: jasmine.createSpy('dismiss')
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MultiDatePickerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty selectedDates array', () => {
    expect(component.selectedDates).toEqual([]);
  });

  it('should have default maxSelections of 10', () => {
    expect(component.maxSelections).toBe(10);
  });

  it('should return correct selectedDatesCount', () => {
    component.selectedDates = [new Date(), new Date()];
    expect(component.selectedDatesCount).toBe(2);
  });

  it('should return correct canSelectMore status', () => {
    component.maxSelections = 2;
    component.selectedDates = [new Date()];
    expect(component.canSelectMore).toBe(true);
    
    component.selectedDates = [new Date(), new Date()];
    expect(component.canSelectMore).toBe(false);
  });

  it('should clear selection when clearSelection is called', () => {
    component.selectedDates = [new Date(), new Date()];
    component.clearSelection();
    expect(component.selectedDates).toEqual([]);
  });
}); 
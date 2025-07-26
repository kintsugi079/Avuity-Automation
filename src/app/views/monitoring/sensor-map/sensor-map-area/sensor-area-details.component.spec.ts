import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SensorAreaDetailsComponent } from './sensor-area-details.component';

describe('MapDetailsComponent', () => {
  let component: SensorAreaDetailsComponent;
  let fixture: ComponentFixture<SensorAreaDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SensorAreaDetailsComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SensorAreaDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

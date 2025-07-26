import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { LocationPerformanceWidget } from './location-performance.widget';

describe('LocationPerformanceWidget', () => {
  let component: LocationPerformanceWidget;
  let fixture: ComponentFixture<LocationPerformanceWidget>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [LocationPerformanceWidget],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(LocationPerformanceWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { OccupancySensorStatusPage } from './occupancy-sensor-status.page';

describe('OccupancySensorStatusPage', () => {
  let component: OccupancySensorStatusPage;
  let fixture: ComponentFixture<OccupancySensorStatusPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [OccupancySensorStatusPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(OccupancySensorStatusPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

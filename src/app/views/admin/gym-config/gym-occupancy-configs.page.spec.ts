import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { GymOccupancyConfigsPage } from './gym-occupancy-configs.page';

describe('GymOccupancyConfigPage', () => {
  let component: GymOccupancyConfigsPage;
  let fixture: ComponentFixture<GymOccupancyConfigsPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [GymOccupancyConfigsPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(GymOccupancyConfigsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

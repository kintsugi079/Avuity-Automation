import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { BuildingOccupancyDashboardPage } from './building-occupancy-dashboard.page';

describe('BuildingOccupancyDashboardPage', () => {
  let component: BuildingOccupancyDashboardPage;
  let fixture: ComponentFixture<BuildingOccupancyDashboardPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BuildingOccupancyDashboardPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(BuildingOccupancyDashboardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

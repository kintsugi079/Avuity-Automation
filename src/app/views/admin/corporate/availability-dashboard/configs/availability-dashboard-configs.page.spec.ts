import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { AvailabilityDashboardConfigsPage } from './availability-dashboard-configs.page';

describe('AvailabilityDashboardConfigsPage', () => {
  let component: AvailabilityDashboardConfigsPage;
  let fixture: ComponentFixture<AvailabilityDashboardConfigsPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [AvailabilityDashboardConfigsPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(AvailabilityDashboardConfigsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

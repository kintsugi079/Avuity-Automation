import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { AreaOccupancyFullPage } from './area-occupancy-full.page';

describe('AreaOccupancyFullPage', () => {
  let component: AreaOccupancyFullPage;
  let fixture: ComponentFixture<AreaOccupancyFullPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [AreaOccupancyFullPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(AreaOccupancyFullPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

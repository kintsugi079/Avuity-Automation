import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { MostBookedFloorsWidget } from './most-booked-floors.widget';

describe('MostBookedFloorsWidget', () => {
  let component: MostBookedFloorsWidget;
  let fixture: ComponentFixture<MostBookedFloorsWidget>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [MostBookedFloorsWidget],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MostBookedFloorsWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

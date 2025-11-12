import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { BookingReportAnonymousPage } from './booking-report-anonymous.page';

describe('BookingReportAnonymousPage', () => {
  let component: BookingReportAnonymousPage;
  let fixture: ComponentFixture<BookingReportAnonymousPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [BookingReportAnonymousPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(BookingReportAnonymousPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

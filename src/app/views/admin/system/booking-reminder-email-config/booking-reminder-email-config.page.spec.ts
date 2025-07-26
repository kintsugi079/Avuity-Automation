import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { BookingReminderEmailConfigPage } from './booking-reminder-email-config.page';

describe('BookingReminderEmailConfigPage', () => {
  let component: BookingReminderEmailConfigPage;
  let fixture: ComponentFixture<BookingReminderEmailConfigPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BookingReminderEmailConfigPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(BookingReminderEmailConfigPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingAreaDetailsComponent } from './booking-area-details.component';

describe('BookingAreaDetailsComponent', () => {
  let component: BookingAreaDetailsComponent;
  let fixture: ComponentFixture<BookingAreaDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BookingAreaDetailsComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookingAreaDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

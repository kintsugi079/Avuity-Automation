import { TestBed } from '@angular/core/testing';
import { UsageBookingService } from './usage-booking.service';

describe('UsageBookingService', () => {
  let service: UsageBookingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsageBookingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

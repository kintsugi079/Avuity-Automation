import { TestBed } from '@angular/core/testing';
import { BookingReportBll } from './booking-report.bll';

describe('BookingReportBll', () => {
  let service: BookingReportBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingReportBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

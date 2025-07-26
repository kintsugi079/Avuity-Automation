import { TestBed } from '@angular/core/testing';
import { BookingRestrictionDetailBll } from './booking-restriction-detail.bll';

describe('BookingRestrictionDetailBll', () => {
  let service: BookingRestrictionDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingRestrictionDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

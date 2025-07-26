import { TestBed } from '@angular/core/testing';
import { BookingRestrictionsBll } from './booking-restrictions.bll';

describe('BookingRestrictionsBll', () => {
  let service: BookingRestrictionsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingRestrictionsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

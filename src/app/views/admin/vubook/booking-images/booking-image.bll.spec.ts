import { TestBed } from '@angular/core/testing';
import { BookingImageBll } from './booking-image.bll';

describe('BookingImageBll', () => {
  let service: BookingImageBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingImageBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

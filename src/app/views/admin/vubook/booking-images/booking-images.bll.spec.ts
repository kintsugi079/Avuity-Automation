import { TestBed } from '@angular/core/testing';
import { BookingImagesBll } from './booking-images.bll';

describe('BookingImagesBll', () => {
  let service: BookingImagesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingImagesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { BookingHeatMapBll } from './booking-heatmap.bll';

describe('BookingHeatMapBll', () => {
  let service: BookingHeatMapBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingHeatMapBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

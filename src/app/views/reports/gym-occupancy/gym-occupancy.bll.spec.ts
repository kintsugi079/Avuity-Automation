import { TestBed } from '@angular/core/testing';
import { GymOccupancyBll } from './gym-occupancy.bll';

describe('GymOccupancyBll', () => {
  let service: GymOccupancyBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GymOccupancyBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { GymOccupancyConfigsBll } from './gym-occupancy-configs.bll';

describe('GymOccupancyConfigsBll', () => {
  let service: GymOccupancyConfigsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GymOccupancyConfigsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

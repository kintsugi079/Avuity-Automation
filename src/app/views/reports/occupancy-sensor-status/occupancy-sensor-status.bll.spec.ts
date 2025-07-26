import { TestBed } from '@angular/core/testing';
import { OccupancySensorStatusBll } from './occupancy-sensor-status.bll';

describe('OccupancySensorStatusBll', () => {
  let service: OccupancySensorStatusBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OccupancySensorStatusBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { AreaOccupancyFullBll } from './area-occupancy-full.bll';

describe('AreaOccupancyFullBll', () => {
  let service: AreaOccupancyFullBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaOccupancyFullBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { SensorMapBll } from './sensor-map.bll';

describe('SensorMapBll', () => {
  let service: SensorMapBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SensorMapBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { DownSensorAreasBll } from './down-sensor-areas.bll';

describe('DownSensorAreasBll', () => {
  let service: DownSensorAreasBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DownSensorAreasBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

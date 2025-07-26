import { TestBed } from '@angular/core/testing';
import { DownSensorBll } from './down-sensor.bll';

describe('DownSensorBll', () => {
  let service: DownSensorBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DownSensorBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { DownSensorsBll } from './down-sensors.bll';

describe('DownSensorsBll', () => {
  let service: DownSensorsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DownSensorsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

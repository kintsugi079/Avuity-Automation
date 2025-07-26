import { TestBed } from '@angular/core/testing';
import { SensorsBll } from './sensors.bll';

describe('SensorsBll', () => {
  let service: SensorsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SensorsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

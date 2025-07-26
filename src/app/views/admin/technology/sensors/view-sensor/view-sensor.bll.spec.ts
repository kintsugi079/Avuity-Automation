import { TestBed } from '@angular/core/testing';
import { ViewSensorBll } from './view-sensor.bll';

describe('ViewSensorBll', () => {
  let service: ViewSensorBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewSensorBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

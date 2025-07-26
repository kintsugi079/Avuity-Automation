import { TestBed } from '@angular/core/testing';
import { TemperatureAlertsBll } from './temperature-alerts.bll';

describe('TemperatureAlertsBll', () => {
  let service: TemperatureAlertsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TemperatureAlertsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

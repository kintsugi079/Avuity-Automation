import { TestBed } from '@angular/core/testing';
import { BatteryTypesBll } from './battery-types.bll';

describe('BatteryTypesBll', () => {
  let service: BatteryTypesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BatteryTypesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

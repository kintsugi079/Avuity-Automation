import { TestBed } from '@angular/core/testing';
import { AvailabilityDashboardBll } from './availability-dashboard.bll';

describe('AvailabilityDashboardBll', () => {
  let service: AvailabilityDashboardBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AvailabilityDashboardBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

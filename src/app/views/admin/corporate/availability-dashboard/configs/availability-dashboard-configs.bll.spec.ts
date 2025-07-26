import { TestBed } from '@angular/core/testing';
import { AvailabilityDashboardConfigsBll } from './availability-dashboard-configs.bll';

describe('AvailabilityDashboardConfigsBll', () => {
  let service: AvailabilityDashboardConfigsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AvailabilityDashboardConfigsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

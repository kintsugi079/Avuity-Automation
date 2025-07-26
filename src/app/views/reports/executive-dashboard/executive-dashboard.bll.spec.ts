import { TestBed } from '@angular/core/testing';
import { ExecutiveDashboardBll } from './executive-dashboard.bll';

describe('ExecutiveDashboardBll', () => {
  let service: ExecutiveDashboardBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExecutiveDashboardBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

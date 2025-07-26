import { TestBed } from '@angular/core/testing';
import { AlertDetailBll } from './alert-detail.bll';

describe('AlertDetailBll', () => {
  let service: AlertDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

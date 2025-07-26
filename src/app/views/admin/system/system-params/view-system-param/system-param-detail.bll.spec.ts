import { TestBed } from '@angular/core/testing';
import { SystemParamDetailBll } from './system-param-detail.bll';

describe('SystemParamDetailBll', () => {
  let service: SystemParamDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SystemParamDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

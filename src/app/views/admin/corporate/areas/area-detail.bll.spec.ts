import { TestBed } from '@angular/core/testing';
import { AreaDetailBll } from './area-detail.bll';

describe('AreaDetailBll', () => {
  let service: AreaDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

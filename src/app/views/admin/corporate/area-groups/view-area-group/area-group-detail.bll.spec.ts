import { TestBed } from '@angular/core/testing';
import { AreaGroupDetailBll } from './area-group-detail.bll';

describe('AreaGroupDetailBll', () => {
  let service: AreaGroupDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaGroupDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

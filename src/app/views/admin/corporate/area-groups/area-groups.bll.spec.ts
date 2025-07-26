import { TestBed } from '@angular/core/testing';
import { AreaGroupsBll } from './area-groups.bll';

describe('AreaGroupsBll', () => {
  let service: AreaGroupsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaGroupsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { AreaBll } from './area.bll';

describe('AreaBll', () => {
  let service: AreaBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

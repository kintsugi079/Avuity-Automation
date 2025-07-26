import { TestBed } from '@angular/core/testing';
import { AreaTypesBll } from './area-types.bll';

describe('AreaTypesBll', () => {
  let service: AreaTypesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaTypesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

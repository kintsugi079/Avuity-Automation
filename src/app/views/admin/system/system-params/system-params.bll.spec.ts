import { TestBed } from '@angular/core/testing';
import { SystemParamsBll } from './system-params.bll';

describe('SystemParamsBll', () => {
  let service: SystemParamsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SystemParamsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

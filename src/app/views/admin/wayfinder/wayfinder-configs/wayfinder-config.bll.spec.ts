import { TestBed } from '@angular/core/testing';
import { WayfinderConfigBll } from './wayfinder-config.bll';

describe('WayfinderConfigBll', () => {
  let service: WayfinderConfigBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WayfinderConfigBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

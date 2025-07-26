import { TestBed } from '@angular/core/testing';
import { WayfinderConfigsBll } from './wayfinder-configs.bll';

describe('WayfinderConfigsBll', () => {
  let service: WayfinderConfigsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WayfinderConfigsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

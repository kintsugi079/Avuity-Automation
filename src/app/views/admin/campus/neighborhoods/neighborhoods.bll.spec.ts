import { TestBed } from '@angular/core/testing';
import { NeighborhoodsBll } from './neighborhoods.bll';

describe('NeighborhoodsBll', () => {
  let service: NeighborhoodsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NeighborhoodsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

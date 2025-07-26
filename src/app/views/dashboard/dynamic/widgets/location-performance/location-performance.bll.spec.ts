import { TestBed } from '@angular/core/testing';
import { LocationPerformanceBll } from './location-performance.bll';

describe('LocationPerformanceBll', () => {
  let service: LocationPerformanceBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationPerformanceBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

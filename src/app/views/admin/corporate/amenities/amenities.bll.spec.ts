import { TestBed } from '@angular/core/testing';
import { AmenitiesBll } from './amenities.bll';

describe('AmenitiesBll', () => {
  let service: AmenitiesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AmenitiesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

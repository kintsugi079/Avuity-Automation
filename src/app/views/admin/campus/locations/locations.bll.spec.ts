import { TestBed } from '@angular/core/testing';
import { LocationsBll } from './locations.bll';

describe('LocationsBll', () => {
  let service: LocationsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

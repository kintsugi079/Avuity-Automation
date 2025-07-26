import { TestBed } from '@angular/core/testing';
import { MostBookedFloorsBll } from './most-booked-floors.bll';

describe('MostBookedFloorsBll', () => {
  let service: MostBookedFloorsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MostBookedFloorsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

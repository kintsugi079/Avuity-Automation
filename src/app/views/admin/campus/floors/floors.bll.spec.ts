import { TestBed } from '@angular/core/testing';
import { FloorsBll } from './floors.bll';

describe('FloorsBll', () => {
  let service: FloorsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FloorsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

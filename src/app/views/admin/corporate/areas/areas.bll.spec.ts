import { TestBed } from '@angular/core/testing';
import { AreasBll } from './areas.bll';

describe('AreasBll', () => {
  let service: AreasBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreasBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

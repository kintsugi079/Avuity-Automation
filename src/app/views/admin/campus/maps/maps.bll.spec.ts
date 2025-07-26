import { TestBed } from '@angular/core/testing';
import { MapsBll } from './maps.bll';

describe('MapsBll', () => {
  let service: MapsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

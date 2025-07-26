import { TestBed } from '@angular/core/testing';
import { MapBll } from './map.bll';

describe('MapBll', () => {
  let service: MapBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

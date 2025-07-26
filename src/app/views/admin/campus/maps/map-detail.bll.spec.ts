import { TestBed } from '@angular/core/testing';
import { MapDetailBll } from './map-detail.bll';

describe('MapDetailBll', () => {
  let service: MapDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MapDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { HeatMapBll } from './heatmap.bll';

describe('HeatMapBll', () => {
  let service: HeatMapBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HeatMapBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

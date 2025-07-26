import { TestBed } from '@angular/core/testing';
import { ViewFloorBll } from './view-floor.bll';

describe('ViewFloorBll', () => {
  let service: ViewFloorBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewFloorBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

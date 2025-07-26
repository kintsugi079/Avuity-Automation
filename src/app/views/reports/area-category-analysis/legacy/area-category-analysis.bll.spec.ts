import { TestBed } from '@angular/core/testing';
import { AreaCategoryAnalysisBll } from './area-category-analysis.bll';

describe('AreaCategoryAnalysisBll', () => {
  let service: AreaCategoryAnalysisBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaCategoryAnalysisBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

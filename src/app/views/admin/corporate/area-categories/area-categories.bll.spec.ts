import { TestBed } from '@angular/core/testing';
import { AreaCategoriesBll } from './area-categories.bll';

describe('AreaCategoriesBll', () => {
  let service: AreaCategoriesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaCategoriesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

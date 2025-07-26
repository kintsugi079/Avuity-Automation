import { TestBed } from '@angular/core/testing';
import { CreateEditBuildingBll } from './create-edit-building.bll';

describe('CreateEditBuildingBll', () => {
  let service: CreateEditBuildingBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CreateEditBuildingBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

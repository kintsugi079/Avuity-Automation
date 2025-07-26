import { TestBed } from '@angular/core/testing';
import { CreateEditFloorBll } from './create-edit-floor.bll';

describe('CreateEditFloorBll', () => {
  let service: CreateEditFloorBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CreateEditFloorBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

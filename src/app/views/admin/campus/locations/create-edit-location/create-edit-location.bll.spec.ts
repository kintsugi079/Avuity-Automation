import { TestBed } from '@angular/core/testing';
import { CreateEditLocationBll } from './create-edit-location.bll';

describe('CreateEditLocationBll', () => {
  let service: CreateEditLocationBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CreateEditLocationBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { CreateEditNeighborhoodBll } from './create-edit-neighborhood.bll';

describe('CreateEditNeighborhoodBll', () => {
  let service: CreateEditNeighborhoodBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CreateEditNeighborhoodBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

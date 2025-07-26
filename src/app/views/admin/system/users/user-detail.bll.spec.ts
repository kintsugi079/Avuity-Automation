import { TestBed } from '@angular/core/testing';
import { UserDetailBll } from './user-detail.bll';

describe('UserDetailBll', () => {
  let service: UserDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

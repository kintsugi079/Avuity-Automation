import { TestBed } from '@angular/core/testing';
import { UserRoleDetailBll } from './user-role-detail.bll';

describe('UserRoleDetailBll', () => {
  let service: UserRoleDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRoleDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

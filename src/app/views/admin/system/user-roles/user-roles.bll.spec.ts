import { TestBed } from '@angular/core/testing';
import { UserRolesBll } from './user-roles.bll';

describe('UserRolesBll', () => {
  let service: UserRolesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRolesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

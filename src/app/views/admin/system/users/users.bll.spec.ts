import { TestBed } from '@angular/core/testing';
import { UsersBll } from './users.bll';

describe('UsersBll', () => {
  let service: UsersBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsersBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

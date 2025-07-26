import { TestBed } from '@angular/core/testing';
import { NotificationDetailBll } from './notification-detail.bll';

describe('NotificationDetailBll', () => {
  let service: NotificationDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

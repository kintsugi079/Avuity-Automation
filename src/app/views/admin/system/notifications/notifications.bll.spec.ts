import { TestBed } from '@angular/core/testing';
import { NotificationsBll } from './notifications.bll';

describe('NotificationsBll', () => {
  let service: NotificationsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

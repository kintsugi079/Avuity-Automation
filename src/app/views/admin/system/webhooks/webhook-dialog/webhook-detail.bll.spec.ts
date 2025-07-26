import { TestBed } from '@angular/core/testing';
import { WebhookDetailBll } from './webhook-detail.bll';

describe('WebhookDetailBll', () => {
  let service: WebhookDetailBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WebhookDetailBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

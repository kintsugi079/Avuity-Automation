import { TestBed } from '@angular/core/testing';
import { WebhooksBll } from './webhooks.bll';

describe('WebhooksBll', () => {
  let service: WebhooksBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WebhooksBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

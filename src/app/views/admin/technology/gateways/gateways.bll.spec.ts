import { TestBed } from '@angular/core/testing';
import { GatewaysBll } from './gateways.bll';

describe('GatewaysBll', () => {
  let service: GatewaysBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GatewaysBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

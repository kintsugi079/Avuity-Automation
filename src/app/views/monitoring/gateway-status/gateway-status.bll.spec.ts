import { TestBed } from '@angular/core/testing';
import { GatewayStatusBll } from './gateway-status.bll';

describe('GatewayStatusBll', () => {
  let service: GatewayStatusBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GatewayStatusBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

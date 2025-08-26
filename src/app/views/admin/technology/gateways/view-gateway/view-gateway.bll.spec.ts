import { TestBed } from '@angular/core/testing';
import { ViewGatewayBll } from './view-gateway.bll';

describe('ViewGatewayBll', () => {
  let service: ViewGatewayBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewGatewayBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

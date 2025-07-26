import { TestBed } from '@angular/core/testing';
import { EditGatewayBll } from './edit-gateway.bll';

describe('EditGatewayBll', () => {
  let service: EditGatewayBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EditGatewayBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

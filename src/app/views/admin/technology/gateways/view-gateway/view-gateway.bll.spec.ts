import { TestBed } from '@angular/core/testing';
import { ViewGatewayComponent } from './view-gateway.component';

describe('GatewayViewComponent', () => {
  let service: ViewGatewayComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewGatewayComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

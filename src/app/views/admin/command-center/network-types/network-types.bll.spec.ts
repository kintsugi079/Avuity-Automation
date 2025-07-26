import { TestBed } from '@angular/core/testing';
import { NetworkTypesBll } from './network-types.bll';

describe('NetworkTypesBll', () => {
  let service: NetworkTypesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NetworkTypesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

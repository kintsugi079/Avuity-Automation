import { TestBed } from '@angular/core/testing';
import { AssetsBll } from './assets.bll';

describe('AssetsBll', () => {
  let service: AssetsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssetsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

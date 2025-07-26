import { TestBed } from '@angular/core/testing';
import { AssetTypesBll } from './asset-types.bll';

describe('AssetTypesBll', () => {
  let service: AssetTypesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssetTypesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

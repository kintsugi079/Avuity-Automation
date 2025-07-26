import { TestBed } from '@angular/core/testing';
import { FirmwareTypesBll } from './firmware-types.bll';

describe('FirmwareTypesBll', () => {
  let service: FirmwareTypesBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FirmwareTypesBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

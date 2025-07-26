import { TestBed } from '@angular/core/testing';
import { BuildingsBll } from './buildings.bll';

describe('BuildingsBll', () => {
  let service: BuildingsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BuildingsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

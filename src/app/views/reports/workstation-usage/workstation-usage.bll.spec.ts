import { TestBed } from '@angular/core/testing';
import { WorkstationUsageBll } from './workstation-usage.bll';

describe('WorkstationUsageBll', () => {
  let service: WorkstationUsageBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkstationUsageBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

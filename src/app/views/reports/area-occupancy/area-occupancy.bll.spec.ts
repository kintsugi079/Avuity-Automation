import { TestBed } from '@angular/core/testing';
import { AreaOccupancyPage } from './area-occupancy.page';

describe('AreaOccupancyPage', () => {
  let service: AreaOccupancyPage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AreaOccupancyPage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

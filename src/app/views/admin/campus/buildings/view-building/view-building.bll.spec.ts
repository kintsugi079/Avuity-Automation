import { TestBed } from '@angular/core/testing';
import { ViewBuildingComponent } from './view-building.component';

describe('ViewBuildingComponent', () => {
  let service: ViewBuildingComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewBuildingComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

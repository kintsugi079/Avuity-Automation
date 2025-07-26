import { TestBed } from '@angular/core/testing';
import { ViewNeighborhoodComponent } from './view-neighborhood.component';

describe('ViewNeighborhoodComponent', () => {
  let service: ViewNeighborhoodComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewNeighborhoodComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

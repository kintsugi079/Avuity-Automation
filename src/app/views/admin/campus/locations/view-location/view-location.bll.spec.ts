import { TestBed } from '@angular/core/testing';
import { ViewLocationComponent } from './view-location.component';

describe('ViewLocationComponent', () => {
  let service: ViewLocationComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewLocationComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

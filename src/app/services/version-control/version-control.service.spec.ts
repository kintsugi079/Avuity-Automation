import { TestBed } from '@angular/core/testing';
import { RemoteConfigProvider } from './version-control.service';

describe('RemoteConfigProvider', () => {
  let service: RemoteConfigProvider;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RemoteConfigProvider);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

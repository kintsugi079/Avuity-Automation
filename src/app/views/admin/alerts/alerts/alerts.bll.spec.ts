import { TestBed } from '@angular/core/testing';
import { AlertsBll } from './alerts.bll';

describe('AlertsBll', () => {
  let service: AlertsBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertsBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

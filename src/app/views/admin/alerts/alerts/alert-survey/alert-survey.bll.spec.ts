import { TestBed } from '@angular/core/testing';
import { AlertSurveryBll } from './alert-survey.bll';

describe('AlertSurveryBll', () => {
  let service: AlertSurveryBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertSurveryBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

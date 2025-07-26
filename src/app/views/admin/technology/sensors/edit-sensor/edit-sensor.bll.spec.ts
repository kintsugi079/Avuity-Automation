import { TestBed } from '@angular/core/testing';
import { EditSensorBll } from './edit-sensor.bll';

describe('EditSensorBll', () => {
  let service: EditSensorBll;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EditSensorBll);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { CheckListDatabase } from './check-list-db';

describe('CheckListDatabase', () => {
  let service: CheckListDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CheckListDatabase);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

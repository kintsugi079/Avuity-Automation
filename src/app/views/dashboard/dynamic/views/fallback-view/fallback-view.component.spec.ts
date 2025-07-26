import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FallbackViewComponent } from './fallback-view.component';

describe('FallbackViewComponent', () => {
  let component: FallbackViewComponent;
  let fixture: ComponentFixture<FallbackViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FallbackViewComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FallbackViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

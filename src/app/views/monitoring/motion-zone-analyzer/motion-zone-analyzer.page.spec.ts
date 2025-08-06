import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { MotionZoneAnalyzerPage } from './motion-zone-analyzer.page';

describe('MotionZoneAnalyzerPage', () => {
  let component: MotionZoneAnalyzerPage;
  let fixture: ComponentFixture<MotionZoneAnalyzerPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MotionZoneAnalyzerPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MotionZoneAnalyzerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { AreaCategoryAnalysisPage } from './area-category-analysis.page';

describe('AreaCategoryAnalysisPage', () => {
  let component: AreaCategoryAnalysisPage;
  let fixture: ComponentFixture<AreaCategoryAnalysisPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [AreaCategoryAnalysisPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(AreaCategoryAnalysisPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

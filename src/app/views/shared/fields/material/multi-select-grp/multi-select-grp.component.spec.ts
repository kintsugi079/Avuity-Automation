import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { MatMultiSelectGrpComponent } from './multi-select-grp.component';

describe('MatMultiSelectGrpComponent', () => {
  let component: MatMultiSelectGrpComponent;
  let fixture: ComponentFixture<MatMultiSelectGrpComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [MatMultiSelectGrpComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MatMultiSelectGrpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

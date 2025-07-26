import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { ViewAlertInstancesDialogComponent } from './view-alert-instances-dialog.component';

describe('ViewAlertInstancesDialogComponent', () => {
  let component: ViewAlertInstancesDialogComponent;
  let fixture: ComponentFixture<ViewAlertInstancesDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ViewAlertInstancesDialogComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ViewAlertInstancesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

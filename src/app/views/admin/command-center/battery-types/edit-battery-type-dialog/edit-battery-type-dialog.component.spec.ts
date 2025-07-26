import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { EditBatteryTypeDialogComponent } from './edit-battery-type-dialog.component';

describe('EditBatteryTypeDialogComponent', () => {
  let component: EditBatteryTypeDialogComponent;
  let fixture: ComponentFixture<EditBatteryTypeDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [EditBatteryTypeDialogComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(EditBatteryTypeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

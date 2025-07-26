import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { EditFirmwareTypeModalComponent } from './edit-firmware-type-modal.component';

describe('EditFirmwareTypeDialogComponent', () => {
  let component: EditFirmwareTypeModalComponent;
  let fixture: ComponentFixture<EditFirmwareTypeModalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [EditFirmwareTypeModalComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(EditFirmwareTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

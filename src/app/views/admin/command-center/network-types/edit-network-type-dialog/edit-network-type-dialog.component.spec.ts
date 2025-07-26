import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { EditNetworkTypeDialogComponent } from './edit-network-type-dialog.component';

describe('EditNetworkTypeDialogComponent', () => {
  let component: EditNetworkTypeDialogComponent;
  let fixture: ComponentFixture<EditNetworkTypeDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [EditNetworkTypeDialogComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(EditNetworkTypeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

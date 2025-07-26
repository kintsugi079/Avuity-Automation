import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { WayfinderConfigDialogComponent } from './wayfinder-config-dialog.component';

describe('WayfinderConfigDialogComponent', () => {
  let component: WayfinderConfigDialogComponent;
  let fixture: ComponentFixture<WayfinderConfigDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WayfinderConfigDialogComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(WayfinderConfigDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

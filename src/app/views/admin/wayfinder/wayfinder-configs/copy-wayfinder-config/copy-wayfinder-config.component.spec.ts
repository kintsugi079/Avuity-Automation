import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { CopyWayfinderConfigComponent } from './copy-wayfinder-config.component';

describe('CopyWayfinderConfigComponent', () => {
  let component: CopyWayfinderConfigComponent;
  let fixture: ComponentFixture<CopyWayfinderConfigComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [CopyWayfinderConfigComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(CopyWayfinderConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

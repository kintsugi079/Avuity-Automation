import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { ViewWayfinderConfigComponent } from './view-wayfinder-config.component';

describe('ViewWayfinderConfigComponent', () => {
  let component: ViewWayfinderConfigComponent;
  let fixture: ComponentFixture<ViewWayfinderConfigComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ViewWayfinderConfigComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ViewWayfinderConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

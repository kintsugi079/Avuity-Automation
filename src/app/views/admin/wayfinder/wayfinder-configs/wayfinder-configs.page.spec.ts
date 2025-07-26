import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { WayfinderConfigsPage } from './wayfinder-configs.page';

describe('WayfinderConfigsPage', () => {
  let component: WayfinderConfigsPage;
  let fixture: ComponentFixture<WayfinderConfigsPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WayfinderConfigsPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(WayfinderConfigsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

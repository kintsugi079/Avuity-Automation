import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { CreateEditNeighborhoodComponent } from './create-edit-neighborhood.component';

describe('CreateEditNeighborhoodComponent', () => {
  let component: CreateEditNeighborhoodComponent;
  let fixture: ComponentFixture<CreateEditNeighborhoodComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [CreateEditNeighborhoodComponent],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateEditNeighborhoodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

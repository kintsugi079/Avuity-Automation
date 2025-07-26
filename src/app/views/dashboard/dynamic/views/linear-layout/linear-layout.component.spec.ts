import { TestBed } from '@angular/core/testing';
import { LinearLayoutComponent } from './linear-layout.component';

describe('LinearLayoutComponent', () => {
    let component: LinearLayoutComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [],
        });
        component = TestBed.inject(LinearLayoutComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Movies } from './movies';

describe('Movies', () => {
  let component: Movies;
  let fixture: ComponentFixture<Movies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
<<<<<<< HEAD
      imports: [Movies],
    }).compileComponents();
=======
      imports: [Movies]
    })
      .compileComponents();
>>>>>>> 2628758430c86edd4b738acd732c28c197abf9ba

    fixture = TestBed.createComponent(Movies);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

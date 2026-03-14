import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuperTableComponent } from './super-table.component';

describe('SuperTableComponent', () => {
  let component: SuperTableComponent;
  let fixture: ComponentFixture<SuperTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuperTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuperTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show loader overlay when loading is true', () => {
    component.loading = true;
    fixture.detectChanges();
    const overlay = fixture.nativeElement.querySelector('.loader-overlay');
    expect(overlay).toBeTruthy();
  });

  it('should hide loader overlay when loading is false', () => {
    component.loading = false;
    fixture.detectChanges();
    const overlay = fixture.nativeElement.querySelector('.loader-overlay');
    expect(overlay).toBeFalsy();
  });
});

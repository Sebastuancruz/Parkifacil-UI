import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PenaltyParamsComponent } from './penalty-params.component';

describe('PenaltyParamsComponent', () => {
  let component: PenaltyParamsComponent;
  let fixture: ComponentFixture<PenaltyParamsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PenaltyParamsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PenaltyParamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

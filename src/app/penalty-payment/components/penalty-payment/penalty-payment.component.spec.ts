import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PenaltyPaymentComponent } from './penalty-payment.component';

describe('PenaltyPaymentComponent', () => {
  let component: PenaltyPaymentComponent;
  let fixture: ComponentFixture<PenaltyPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PenaltyPaymentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PenaltyPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

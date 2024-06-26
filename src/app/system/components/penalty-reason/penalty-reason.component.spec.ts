import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PenaltyReasonComponent } from './penalty-reason.component';

describe('PenaltyReasonComponent', () => {
  let component: PenaltyReasonComponent;
  let fixture: ComponentFixture<PenaltyReasonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PenaltyReasonComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PenaltyReasonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

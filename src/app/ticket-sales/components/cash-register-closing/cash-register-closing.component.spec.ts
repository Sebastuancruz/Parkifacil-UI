import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashRegisterClosingComponent } from './cash-register-closing.component';

describe('CashRegisterClosingComponent', () => {
  let component: CashRegisterClosingComponent;
  let fixture: ComponentFixture<CashRegisterClosingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CashRegisterClosingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CashRegisterClosingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

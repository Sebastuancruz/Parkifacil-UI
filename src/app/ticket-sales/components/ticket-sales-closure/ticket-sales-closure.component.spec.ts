import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketSalesClosureComponent } from './ticket-sales-closure.component';

describe('TicketSalesClosureComponent', () => {
  let component: TicketSalesClosureComponent;
  let fixture: ComponentFixture<TicketSalesClosureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketSalesClosureComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TicketSalesClosureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

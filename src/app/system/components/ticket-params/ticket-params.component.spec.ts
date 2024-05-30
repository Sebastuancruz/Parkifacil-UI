import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketParamsComponent } from './ticket-params.component';

describe('TicketParamsComponent', () => {
  let component: TicketParamsComponent;
  let fixture: ComponentFixture<TicketParamsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketParamsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TicketParamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

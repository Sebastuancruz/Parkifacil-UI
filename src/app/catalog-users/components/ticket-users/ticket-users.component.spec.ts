import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketUsersComponent } from './ticket-users.component';

describe('TicketUsersComponent', () => {
  let component: TicketUsersComponent;
  let fixture: ComponentFixture<TicketUsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketUsersComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TicketUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

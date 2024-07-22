import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitacoraTicketParamsComponent } from './bitacora-ticket-params.component';

describe('BitacoraTicketParamsComponent', () => {
  let component: BitacoraTicketParamsComponent;
  let fixture: ComponentFixture<BitacoraTicketParamsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitacoraTicketParamsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BitacoraTicketParamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

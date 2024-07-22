import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitacoraVentasComponent } from './bitacora-ventas.component';

describe('BitacoraVentasComponent', () => {
  let component: BitacoraVentasComponent;
  let fixture: ComponentFixture<BitacoraVentasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitacoraVentasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BitacoraVentasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

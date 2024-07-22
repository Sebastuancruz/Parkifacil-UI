import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitacoraVendedoresComponent } from './bitacora-vendedores.component';

describe('BitacoraVendedoresComponent', () => {
  let component: BitacoraVendedoresComponent;
  let fixture: ComponentFixture<BitacoraVendedoresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitacoraVendedoresComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BitacoraVendedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

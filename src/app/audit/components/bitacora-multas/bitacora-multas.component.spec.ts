import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitacoraMultasComponent } from './bitacora-multas.component';

describe('BitacoraMultasComponent', () => {
  let component: BitacoraMultasComponent;
  let fixture: ComponentFixture<BitacoraMultasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitacoraMultasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BitacoraMultasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

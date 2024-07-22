import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitacoraMultaParamsComponent } from './bitacora-multa-params.component';

describe('BitacoraMultaParamsComponent', () => {
  let component: BitacoraMultaParamsComponent;
  let fixture: ComponentFixture<BitacoraMultaParamsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitacoraMultaParamsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BitacoraMultaParamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

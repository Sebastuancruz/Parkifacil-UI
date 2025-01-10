import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParkingMetersCatalogComponent } from './parking-meters-catalog.component';

describe('ParkingMetersCatalogComponent', () => {
  let component: ParkingMetersCatalogComponent;
  let fixture: ComponentFixture<ParkingMetersCatalogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParkingMetersCatalogComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParkingMetersCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

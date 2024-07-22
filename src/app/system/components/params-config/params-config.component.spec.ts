import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParamsConfigComponent } from './params-config.component';

describe('ParamsConfigComponent', () => {
  let component: ParamsConfigComponent;
  let fixture: ComponentFixture<ParamsConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParamsConfigComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParamsConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

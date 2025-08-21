import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactDetalleComponent } from './fact-detalle.component';

describe('FactDetalleComponent', () => {
  let component: FactDetalleComponent;
  let fixture: ComponentFixture<FactDetalleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactDetalleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactContenidoComponent } from './fact-contenido.component';

describe('FactContenidoComponent', () => {
  let component: FactContenidoComponent;
  let fixture: ComponentFixture<FactContenidoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactContenidoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactContenidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

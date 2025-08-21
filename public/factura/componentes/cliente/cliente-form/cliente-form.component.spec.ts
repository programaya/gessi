import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactClienteFormComponent } from './cliente-form.component';

describe('FactClienteFormComponent', () => {
  let component: FactClienteFormComponent;
  let fixture: ComponentFixture<FactClienteFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactClienteFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactClienteFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

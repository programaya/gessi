import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactPanel1Component } from './panel1.component';

describe('FactPanel1Component', () => {
  let component: FactPanel1Component;
  let fixture: ComponentFixture<FactPanel1Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactPanel1Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactPanel1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

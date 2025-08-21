import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactPanelProdComponent } from './panel-prod.component';

describe('FactPanelProdComponent', () => {
  let component: FactPanelProdComponent;
  let fixture: ComponentFixture<FactPanelProdComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactPanelProdComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactPanelProdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

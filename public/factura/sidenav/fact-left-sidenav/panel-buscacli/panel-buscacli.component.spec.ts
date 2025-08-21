import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactPanelBuscacliComponent } from './panel-buscacli.component';

describe('PanelBuscacliComponent', () => {
  let component: FactPanelBuscacliComponent;
  let fixture: ComponentFixture<FactPanelBuscacliComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactPanelBuscacliComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactPanelBuscacliComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactPanelCliComponent } from './panel-cli.component';

describe('Panel2Component', () => {
  let component: FactPanelCliComponent;
  let fixture: ComponentFixture<FactPanelCliComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactPanelCliComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactPanelCliComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

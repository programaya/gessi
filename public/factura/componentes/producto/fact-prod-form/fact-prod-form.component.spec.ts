import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactProdFormComponent } from './fact-prod-form.component';

describe('FactProdFormComponent', () => {
  let component: FactProdFormComponent;
  let fixture: ComponentFixture<FactProdFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactProdFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactProdFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

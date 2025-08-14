import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactBaseComponent } from './fact-base.component';

describe('FacturaComponent', () => {
  let component: FactBaseComponent;
  let fixture: ComponentFixture<FactBaseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactBaseComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

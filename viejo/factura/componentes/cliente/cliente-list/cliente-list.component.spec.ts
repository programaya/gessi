import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactClienteListComponent } from './cliente-list.component';

describe('FactClienteListComponent', () => {
  let component: FactClienteListComponent;
  let fixture: ComponentFixture<FactClienteListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactClienteListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactClienteListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

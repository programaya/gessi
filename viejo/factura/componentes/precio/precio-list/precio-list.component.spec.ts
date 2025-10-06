import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactPrecioListComponent } from './precio-list.component';

describe('PrecioListComponent', () => {
  let component: FactPrecioListComponent;
  let fixture: ComponentFixture<FactPrecioListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactPrecioListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactPrecioListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

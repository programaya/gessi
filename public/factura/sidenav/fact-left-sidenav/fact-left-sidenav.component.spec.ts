import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactLeftSidenavComponent } from './fact-left-sidenav.component';

describe('FactLeftSidenavComponent', () => {
  let component: FactLeftSidenavComponent;
  let fixture: ComponentFixture<FactLeftSidenavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactLeftSidenavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactLeftSidenavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

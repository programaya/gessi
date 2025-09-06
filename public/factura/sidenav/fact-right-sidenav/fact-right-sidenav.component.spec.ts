import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FactRightSidenavComponent } from './fact-right-sidenav.component';

describe('FactRightSidenavComponent', () => {
  let component: FactRightSidenavComponent;
  let fixture: ComponentFixture<FactRightSidenavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FactRightSidenavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FactRightSidenavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

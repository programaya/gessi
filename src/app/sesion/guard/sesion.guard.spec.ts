import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { SesionGuard } from './sesion.guard';

describe('SesionGuard', () => {  
  const executeGuard: CanActivateFn = (...guardParameters) => 
  TestBed.runInInjectionContext(() => SesionGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});

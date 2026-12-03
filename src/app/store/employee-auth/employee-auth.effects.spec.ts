import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { NEVER, Subject, of, throwError } from 'rxjs';
import { EmployeeAuthService } from '../../core/services/employee-auth.service';
import { EmployeeAuthActions } from './employee-auth.actions';
import { EmployeeAuthEffects } from './employee-auth.effects';

describe('EmployeeAuthEffects', () => {
  const service = { logout: vi.fn() };
  const router = { navigate: vi.fn() };
  let actions$: Subject<Action>;
  let effects: EmployeeAuthEffects;
  let emitted: Action[];

  beforeEach(() => {
    service.logout.mockReset();
    router.navigate.mockReset();
    actions$ = new Subject<Action>();
    emitted = [];

    TestBed.configureTestingModule({
      providers: [
        EmployeeAuthEffects,
        { provide: Actions, useValue: actions$ },
        { provide: EmployeeAuthService, useValue: service },
        { provide: Router, useValue: router },
      ],
    });
    effects = TestBed.inject(EmployeeAuthEffects);
    effects.logout$.subscribe((action) => emitted.push(action));
    effects.logoutSuccess$.subscribe();
  });

  it('asks the API to end the session before signing the panel out', () => {
    service.logout.mockReturnValue(of(undefined));

    actions$.next(EmployeeAuthActions.logout());

    expect(service.logout).toHaveBeenCalledTimes(1);
    expect(emitted).toEqual([EmployeeAuthActions.logoutSuccess()]);
  });

  it('signs the panel out even when the API refuses', () => {
    service.logout.mockReturnValue(throwError(() => new Error('401')));

    actions$.next(EmployeeAuthActions.logout());

    expect(emitted).toEqual([EmployeeAuthActions.logoutSuccess()]);
  });

  it('opens the login screen only after the session is gone from the store', () => {
    service.logout.mockReturnValue(NEVER);

    actions$.next(EmployeeAuthActions.logout());
    expect(router.navigate).not.toHaveBeenCalled();

    actions$.next(EmployeeAuthActions.logoutSuccess());
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login']);
  });
});

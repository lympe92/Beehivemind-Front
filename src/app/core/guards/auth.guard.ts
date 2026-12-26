import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs';
import { selectIsLoggedIn } from '../../store/auth/auth.selectors';
import { rememberDestination } from '../utils/return-to';

/** Signed out: to the sign-in page, which brings them back here once they are in (`return-to.ts`). */
export const authGuard: CanActivateFn = (_route, state) => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectIsLoggedIn).pipe(
    take(1),
    map((isLoggedIn) => {
      if (isLoggedIn) return true;
      rememberDestination(state.url);
      return router.createUrlTree(['/auth/login']);
    }),
  );
};

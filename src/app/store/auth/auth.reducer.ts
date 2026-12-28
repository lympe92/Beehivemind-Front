import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { initialAuthState } from './auth.state';

export const authReducer = createReducer(
  initialAuthState,

  on(AuthActions.loginNeedsCountry, (state, { user }) => ({
    ...state,
    loading: false,
    error: null,
    pendingUser: user,
  })),

  on(AuthActions.login, AuthActions.loginWithGoogle, AuthActions.loginWithApple, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AuthActions.loginSuccess, (state, { user }) => ({
    ...state,
    user,
    loading: false,
    error: null,
    twoFactorToken: null,
    twoFactorPending: null,
    pendingUser: null,
  })),

  on(AuthActions.loginFailure, (state, { error, retryAfterMinutes }) => ({
    ...state,
    loading: false,
    error,
    retryAfterMinutes: retryAfterMinutes ?? null,
  })),

  on(AuthActions.loginRequires2FA, (state, { twoFactorToken }) => ({
    ...state,
    loading: false,
    error: null,
    twoFactorToken,
    twoFactorPending: 'verify' as const,
  })),

  on(AuthActions.loginRequires2FASetup, (state, { twoFactorToken }) => ({
    ...state,
    loading: false,
    error: null,
    twoFactorToken,
    twoFactorPending: 'setup' as const,
  })),

  on(AuthActions.verify2FA, AuthActions.verify2FABackup, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AuthActions.verify2FAFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(AuthActions.teamWelcomeDismissed, (state) => ({
    ...state,
    user: state.user?.team
      ? { ...state.user, team: { ...state.user.team, show_welcome: false } }
      : state.user,
  })),

  on(AuthActions.profileCompleted, (state, { changes }) => ({
    ...state,
    user: state.user ? { ...state.user, ...changes } : state.user,
  })),

  on(
    AuthActions.logoutSuccess,
    AuthActions.accountDeleted,
    AuthActions.accountRemoved,
    AuthActions.sessionCleared,
    () => initialAuthState,
  ),
);

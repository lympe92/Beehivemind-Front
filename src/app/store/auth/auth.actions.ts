import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from './auth.state';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    Login: props<{ email: string; password: string }>(),
    'Login Success': props<{ user: User }>(),
    'Login Failure': props<{ error: string; retryAfterMinutes?: number }>(),
    'Login With Google': props<{ credential: string; inviteToken?: string }>(),
    // Apple sends the name with the first sign-in only, outside the token.
    'Login With Apple': props<{ credential: string; givenName: string; familyName: string }>(),
    'Login Needs Country': props<{ user: User }>(),

    // 2FA during login
    'Login Requires 2FA': props<{ twoFactorToken: string }>(),
    'Login Requires 2FA Setup': props<{ twoFactorToken: string }>(),
    'Verify 2FA': props<{ twoFactorToken: string; code: string }>(),
    'Verify 2FA Backup': props<{ twoFactorToken: string; backupCode: string }>(),
    'Verify 2FA Failure': props<{ error: string }>(),

    Logout: emptyProps(),
    'Logout Success': emptyProps(),

    // The account holder closed their account: the session ends with no API call left to make.
    'Account Deleted': emptyProps(),
    // Somebody else deleted the account — an editor removed by the team owner.
    'Account Removed': emptyProps(),

    // Logged out on a page that carries on by itself — the invite screen — so nothing navigates.
    'Session Cleared': emptyProps(),

    'Team Welcome Dismissed': emptyProps(),

    // The setup wizard saved a name or a country for a session that already exists.
    'Profile Completed': props<{ changes: Partial<User> }>(),
  },
});

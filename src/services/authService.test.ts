import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  authService,
  canAccessAdminPortal,
  canAccessTeacherPortal,
  getRoleDisplayLabel,
  GUEST_USER_PROFILE,
  toUserProfile,
  validateRegisterInput,
} from './authService';
import { ApiError, tokenStorage } from './api';
import { AuthUser } from '../types/auth';

const SAMPLE_USER: AuthUser = {
  id: 'usr-123',
  email: 'mcurie@sorbonne.fr',
  username: 'mcurie',
  full_name: 'Marie Curie',
  role: 'researcher',
  institution: 'Sorbonne University',
  department: 'Radiochemistry',
  is_active: true,
  created_at: '2026-10-01T10:00:00Z',
};

describe('authService & RBAC helpers', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    tokenStorage.set(null);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    tokenStorage.set(null);
  });

  it('persists session token on successful login', async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          access_token: 'tok_secure_123',
          token_type: 'bearer',
          expires_in_seconds: 2592000,
          user: SAMPLE_USER,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch;

    const res = await authService.login({
      email_or_username: 'mcurie',
      password: 'Radioactivity123!',
    });

    expect(res.user.username).toBe('mcurie');
    expect(tokenStorage.get()).toBe('tok_secure_123');
  });

  it('throws ApiError on invalid credentials or rate limiting without faking login', async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ detail: 'Invalid email/username or password.' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch;

    await expect(
      authService.login({ email_or_username: 'mcurie', password: 'wrong' })
    ).rejects.toBeInstanceOf(ApiError);
    expect(tokenStorage.get()).toBeNull();
  });

  it('validates registration fields and blocks privileged self-registration', async () => {
    const invalid = validateRegisterInput({
      email: 'not-an-email',
      username: 'x',
      full_name: '',
      password: '123',
      role: 'admin' as any,
    });

    expect(invalid.valid).toBe(false);
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.username).toBeDefined();
    expect(invalid.errors.full_name).toBeDefined();
    expect(invalid.errors.password).toBeDefined();
    expect(invalid.errors.role).toBeDefined();

    await expect(
      authService.register({
        email: 'bad',
        username: 'ab',
        full_name: 'Test',
        password: 'short',
        role: 'student',
      })
    ).rejects.toMatchObject({ status: 422 });
  });

  it('hydrates active session via getMe and clears token on 401', async () => {
    tokenStorage.set('valid_token');
    globalThis.fetch = (async () =>
      new Response(JSON.stringify(SAMPLE_USER), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch;

    const me = await authService.getMe();
    expect(me?.email).toBe('mcurie@sorbonne.fr');

    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ detail: 'Expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch;

    const expired = await authService.getMe();
    expect(expired).toBeNull();
    expect(tokenStorage.get()).toBeNull();
  });

  it('clears token on logout even when network fails', async () => {
    tokenStorage.set('tok_to_clear');
    globalThis.fetch = (async () => {
      throw new TypeError('Network offline');
    }) as typeof fetch;

    await authService.logout();
    expect(tokenStorage.get()).toBeNull();
  });

  it('computes role portal permissions and profile mapping accurately', () => {
    expect(canAccessTeacherPortal('student')).toBe(false);
    expect(canAccessTeacherPortal('researcher')).toBe(false);
    expect(canAccessTeacherPortal('guest')).toBe(false);
    expect(canAccessTeacherPortal('teacher')).toBe(true);
    expect(canAccessTeacherPortal('instructor')).toBe(true);
    expect(canAccessTeacherPortal('admin')).toBe(true);

    expect(canAccessAdminPortal('teacher')).toBe(false);
    expect(canAccessAdminPortal('admin')).toBe(true);

    expect(getRoleDisplayLabel('admin')).toBe('Institution Administrator');
    expect(getRoleDisplayLabel('teacher')).toBe('Chemistry Faculty');
    expect(getRoleDisplayLabel('guest')).toBe('Guest Explorer');

    expect(toUserProfile(null)).toEqual(GUEST_USER_PROFILE);
    const mapped = toUserProfile(SAMPLE_USER);
    expect(mapped.name).toBe('Marie Curie');
    expect(mapped.institution).toBe('Sorbonne University');
  });
});

/**
 * Frontend Authentication & Role Authorization Service
 * Connects to /api/v1/auth/* with strict credential error handling (never mocks failed logins).
 */

import { API_BASE_URL, ApiError, tokenStorage } from './api';
import {
  AuthTokenResponse,
  AuthUser,
  AuthValidationResult,
  LoginPayload,
  RegisterPayload,
  UserRole,
} from '../types/auth';
import { UserProfile } from '../types/navigation';

const DEFAULT_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#D47942"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#FDF8F5">P</text></svg>'
  );

export const GUEST_USER_PROFILE: UserProfile = {
  id: '00000000-0000-0000-0000-000000000001',
  name: 'Guest Explorer',
  email: 'guest@protonpages.org',
  role: 'guest',
  avatarUrl: DEFAULT_AVATAR_SVG,
  streakDays: 1,
  xpEarned: 0,
  institution: 'Proton Open Chemistry Lab',
  department: 'General Chemistry',
};

function resolveAuthUrl(path: string): string {
  const base = API_BASE_URL.startsWith('http')
    ? API_BASE_URL
    : typeof window !== 'undefined' && window.location?.origin
    ? `${window.location.origin}${API_BASE_URL}`
    : `http://localhost:8000${API_BASE_URL}`;
  return `${base}/auth${path}`;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.error?.message === 'string') {
      return body.error.message;
    }
    if (typeof body?.detail === 'string') {
      return body.detail;
    }
    if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
      return body.detail[0].msg;
    }
  } catch {
    // Fallback to HTTP status text
  }
  return `Authentication request failed (${response.status} ${response.statusText})`;
}

export function canAccessTeacherPortal(role?: string): boolean {
  return role === 'teacher' || role === 'instructor' || role === 'admin';
}

export function canAccessAdminPortal(role?: string): boolean {
  return role === 'admin';
}

export function getRoleDisplayLabel(role?: string): string {
  switch (role) {
    case 'admin':
      return 'Institution Administrator';
    case 'teacher':
    case 'instructor':
      return 'Chemistry Faculty';
    case 'researcher':
      return 'Research Chemist';
    case 'student':
      return 'Chemistry Student';
    default:
      return 'Guest Explorer';
  }
}

export function toUserProfile(user: AuthUser | null): UserProfile {
  if (!user) {
    return GUEST_USER_PROFILE;
  }
  const initial = (user.full_name || user.username || 'P').charAt(0).toUpperCase();
  const avatarSvg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#8B572A"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#FDF8F5">${initial}</text></svg>`
    );

  return {
    id: user.id,
    name: user.full_name,
    email: user.email,
    role: user.role,
    avatarUrl: avatarSvg,
    streakDays: 1,
    xpEarned: 0,
    institution: user.institution || 'Proton Pages Academic Network',
    department: user.department || 'Chemical Sciences',
  };
}

export function validateRegisterInput(payload: RegisterPayload): AuthValidationResult {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const usernameRegex = /^[a-zA-Z0-9_-]{3,50}$/;

  if (!payload.full_name.trim()) {
    errors.full_name = 'Full name is required.';
  }
  if (!emailRegex.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!usernameRegex.test(payload.username.trim())) {
    errors.username = 'Username must be 3-50 characters (letters, numbers, _ or -).';
  }
  if (payload.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }
  if (payload.role !== 'student' && payload.role !== 'researcher') {
    errors.role = 'Self-registration is limited to Student and Researcher roles.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokenResponse> {
    const response = await fetch(resolveAuthUrl('/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const msg = await parseErrorMessage(response);
      throw new ApiError(response.status, msg);
    }

    const data: AuthTokenResponse = await response.json();
    tokenStorage.set(data.access_token);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthTokenResponse> {
    const validation = validateRegisterInput(payload);
    if (!validation.valid) {
      const firstErr = Object.values(validation.errors)[0];
      throw new ApiError(422, firstErr, validation.errors);
    }

    const response = await fetch(resolveAuthUrl('/register'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const msg = await parseErrorMessage(response);
      throw new ApiError(response.status, msg);
    }

    const data: AuthTokenResponse = await response.json();
    tokenStorage.set(data.access_token);
    return data;
  },

  async getMe(): Promise<AuthUser | null> {
    const token = tokenStorage.get();
    if (!token) {
      return null;
    }

    const response = await fetch(resolveAuthUrl('/me'), {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      tokenStorage.set(null);
      return null;
    }

    if (!response.ok) {
      const msg = await parseErrorMessage(response);
      throw new ApiError(response.status, msg);
    }

    return (await response.json()) as AuthUser;
  },

  async logout(): Promise<void> {
    const token = tokenStorage.get();
    try {
      if (token) {
        await fetch(resolveAuthUrl('/logout'), {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch {
      // Clear local session regardless of network failure
    } finally {
      tokenStorage.set(null);
    }
  },
};

export type { UserRole };

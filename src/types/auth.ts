/**
 * Frontend Authentication, Session, and RBAC Types
 * Aligned with FastAPI /api/v1/auth endpoints.
 */

export type UserRole = 'student' | 'teacher' | 'instructor' | 'researcher' | 'admin' | 'guest';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  institution?: string | null;
  department?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface LoginPayload {
  email_or_username: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  full_name: string;
  password: string;
  role: 'student' | 'researcher';
  institution?: string;
  department?: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in_seconds: number;
  user: AuthUser;
}

export interface AuthValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

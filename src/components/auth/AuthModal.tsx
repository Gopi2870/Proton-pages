import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../contexts/AuthContext';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    register,
    isLoading,
    error,
    clearError,
  } = useAuth();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [role, setRole] = useState<'student' | 'researcher'>('student');
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState('');

  useEffect(() => {
    clearError();
  }, [authModalMode, isAuthModalOpen, clearError]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrUsername.trim() || !loginPassword) return;
    await login({
      email_or_username: emailOrUsername.trim(),
      password: loginPassword,
    });
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register({
      full_name: fullName.trim(),
      email: email.trim(),
      username: username.trim(),
      password: regPassword,
      role,
      institution: institution.trim() || undefined,
      department: department.trim() || undefined,
    });
  };

  const passwordStrength =
    regPassword.length >= 12 && /[A-Z]/.test(regPassword) && /[0-9]/.test(regPassword)
      ? 'Strong'
      : regPassword.length >= 8
      ? 'Acceptable'
      : regPassword.length > 0
      ? 'Too short (min 8 chars)'
      : '';

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      title={authModalMode === 'login' ? 'Sign In to Proton Pages' : 'Create Academic Account'}
      icon="verified_user"
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-container">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className={`py-2 px-3 rounded-lg font-label-md text-label-md font-semibold transition-all ${
              authModalMode === 'login'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className={`py-2 px-3 rounded-lg font-label-md text-label-md font-semibold transition-all ${
              authModalMode === 'register'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-error-container text-on-error-container text-body-sm flex items-start gap-2 border border-error/20"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
            <span>{error}</span>
          </div>
        )}

        {authModalMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5">
                Email or Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="e.g. mcurie or mcurie@university.edu"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-md font-semibold shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              {isLoading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rosalind Franklin"
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="rfranklin"
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            <div>
              <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                Academic Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="r.franklin@cam.ac.uk"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-label-sm text-label-sm font-semibold text-on-surface">
                  Password (min. 8 characters)
                </label>
                {passwordStrength && (
                  <span className="font-code-sm text-[11px] text-primary font-semibold">
                    {passwordStrength}
                  </span>
                )}
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                Academic Track
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'student' | 'researcher')}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="student">Chemistry Student</option>
                <option value="researcher">Research Chemist</option>
              </select>
              <p className="mt-1 text-[11px] text-on-surface-variant">
                Faculty and Institution Admin roles are assigned by an administrator after registration.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                  Institution (Optional)
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="MIT / Caltech"
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1">
                  Department (Optional)
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Physical Chemistry"
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-md font-semibold shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-surface-container-low flex items-center justify-between text-body-sm text-on-surface-variant">
          <span>Prefer exploring simulations offline?</span>
          <button
            type="button"
            onClick={closeAuthModal}
            className="font-semibold text-primary hover:underline"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </Modal>
  );
};

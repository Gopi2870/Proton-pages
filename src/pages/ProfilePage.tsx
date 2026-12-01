import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getRoleDisplayLabel } from '../services/authService';
import { bookmarksApi, experimentsApi } from '../services/api';
import { NavigationPath } from '../types/navigation';

interface ProfilePageProps {
  onNavigate?: (path: NavigationPath) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const {
    user,
    profile,
    role,
    isAuthenticated,
    isLoading,
    openAuthModal,
    logout,
    refreshSession,
  } = useAuth();

  const [bookmarkCount, setBookmarkCount] = useState<number>(0);
  const [experimentCount, setExperimentCount] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([bookmarksApi.getBookmarks(), experimentsApi.getExperiments()])
      .then(([bookmarks, experiments]) => {
        if (!cancelled) {
          setBookmarkCount(bookmarks.length);
          setExperimentCount(experiments.length);
        }
      })
      .catch(() => {
        // Leave counts at 0 on transient error
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return (
    <div className="p-space-md lg:p-space-xl max-w-5xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[28px]">badge</span>
            Academic Profile & Credentials
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Live session status, institutional affiliation, RBAC portal permissions, and lab notebook counts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md font-semibold shadow-xs hover:opacity-95 transition-opacity flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors"
              >
                Create Account
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={refreshSession}
                disabled={isLoading}
                className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">refresh</span>
                <span>Verify Session</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="px-4 py-2 rounded-xl bg-error-container text-on-error-container font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                <span>Sign Out</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Identity Card */}
      <div className="bg-surface-container-lowest border border-surface-container-high rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-surface-container-low pb-6">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-primary/30 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface truncate">
                {profile.name}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full font-code-sm text-[11px] font-semibold ${
                  isAuthenticated
                    ? 'bg-secondary-fixed text-on-secondary-fixed-variant'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {isAuthenticated ? 'Authenticated Session' : 'Guest Explorer Mode'}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              {profile.email} • {user ? `@${user.username}` : 'Unauthenticated local exploration'}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-surface-container-low border border-surface-container-high font-label-sm text-label-sm text-primary font-semibold">
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span>{getRoleDisplayLabel(role)}</span>
            </div>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
            <span className="text-on-surface-variant font-label-sm text-[11px] uppercase tracking-wider block mb-1">
              Institution
            </span>
            <span className="font-label-md font-semibold text-on-surface">
              {profile.institution}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
            <span className="text-on-surface-variant font-label-sm text-[11px] uppercase tracking-wider block mb-1">
              Department
            </span>
            <span className="font-label-md font-semibold text-on-surface">
              {profile.department}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
            <span className="text-on-surface-variant font-label-sm text-[11px] uppercase tracking-wider block mb-1">
              Saved Bookmarks
            </span>
            <span className="font-code-md text-lg font-bold text-primary">
              {bookmarkCount}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
            <span className="text-on-surface-variant font-label-sm text-[11px] uppercase tracking-wider block mb-1">
              Lab Experiments
            </span>
            <span className="font-code-md text-lg font-bold text-secondary">
              {experimentCount}
            </span>
          </div>
        </div>

        {/* Role Portal Access Summary */}
        <div className="pt-2 space-y-3">
          <h3 className="font-label-md font-semibold text-on-surface">
            Portal & Workspace Access Permissions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('dashboard')}
              className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-high text-left hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label-md font-semibold text-on-surface">Student & Lab Suite</span>
                <span className="material-symbols-outlined text-secondary text-[18px]">check_circle</span>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-1">
                Virtual rigs, reaction solver, and assignments.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('teacher-portal')}
              className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-high text-left hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label-md font-semibold text-on-surface">Faculty Grading Portal</span>
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    isAuthenticated && (role === 'teacher' || role === 'instructor' || role === 'admin')
                      ? 'text-secondary'
                      : 'text-outline'
                  }`}
                >
                  {isAuthenticated && (role === 'teacher' || role === 'instructor' || role === 'admin')
                    ? 'check_circle'
                    : 'lock'}
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-1">
                Course authoring, lab rubrics, and grading.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('institution-portal')}
              className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-high text-left hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label-md font-semibold text-on-surface">Institution Admin</span>
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    isAuthenticated && role === 'admin' ? 'text-secondary' : 'text-outline'
                  }`}
                >
                  {isAuthenticated && role === 'admin' ? 'check_circle' : 'lock'}
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-1">
                User governance, RBAC roles, and audit logs.
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

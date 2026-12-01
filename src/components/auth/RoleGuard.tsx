import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/auth';
import { getRoleDisplayLabel } from '../../services/authService';
import { NavigationPath } from '../../types/navigation';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  portalTitle: string;
  onNavigate: (path: NavigationPath) => void;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  portalTitle,
  onNavigate,
  children,
}) => {
  const { isAuthenticated, role, openAuthModal } = useAuth();

  const isAuthorized = isAuthenticated && (role === 'admin' || allowedRoles.includes(role));

  if (isAuthorized) {
    return <>{children}</>;
  }

  return (
    <div className="p-8 max-w-2xl mx-auto my-12 bg-surface-container-lowest rounded-2xl border border-surface-container-high shadow-sm text-center space-y-5">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
        <span className="material-symbols-outlined text-[30px]">lock</span>
      </div>

      <div className="space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-code-sm text-[11px] font-semibold">
          ROLE-BASED ACCESS CONTROL
        </span>
        <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
          {portalTitle} Requires Elevated Credentials
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          {isAuthenticated
            ? `Your current role (${getRoleDisplayLabel(role)}) does not have permission to open this portal.`
            : `Please sign in with an authorized ${allowedRoles.map(getRoleDisplayLabel).join(' or ')} account to access this workspace.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-semibold shadow-sm hover:opacity-95 transition-opacity flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">login</span>
          <span>{isAuthenticated ? 'Switch Account' : 'Sign In'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
};

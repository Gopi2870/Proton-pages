import React, { useEffect, useState } from 'react';
import { Building2, ShieldCheck, UserCheck, Key } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { educationService } from '../services/educationService';
import { CampusTelemetry } from '../types/education';

export const InstitutionUsersPage: React.FC = () => {
  const [telemetry, setTelemetry] = useState<CampusTelemetry | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    educationService
      .getCampusStats()
      .then((res) => {
        if (mounted) setTelemetry(res);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading || !telemetry) {
    return (
      <div className="p-6 text-xs text-on-surface-variant">
        Loading campus user quota telemetry...
      </div>
    );
  }

  const remainingSeats = Math.max(0, telemetry.studentSeatsTotal - telemetry.studentSeatsAllocated);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
          <Building2 className="w-5 h-5 text-secondary" /> Campus Seat Allocation & Provisioning
        </h2>
        <p className="text-xs text-on-surface-variant mt-1">
          Live institutional licensing metrics synced with user roles and course provisions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Allocated Student Seats"
          value={`${telemetry.studentSeatsAllocated} / ${telemetry.studentSeatsTotal}`}
          subtitle={`${remainingSeats} seats remaining`}
          icon={<UserCheck className="w-4 h-4 text-secondary" />}
        />
        <StatCard
          title="Faculty & Admin Accounts"
          value={`${telemetry.facultyCount} Active`}
          subtitle={`${telemetry.activeCourses} active chemistry courses`}
          icon={<ShieldCheck className="w-4 h-4 text-primary" />}
        />
        <StatCard
          title="Compliance Posture"
          value={telemetry.ferpaCompliant ? 'FERPA Verified' : 'Review Required'}
          subtitle={`${telemetry.totalUsers} total provisioned accounts`}
          icon={<Key className="w-4 h-4 text-emerald-500" />}
        />
      </div>
    </div>
  );
};

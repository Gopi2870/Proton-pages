import React, { useEffect, useState } from 'react';
import { Activity, HardDrive, ShieldCheck, Users } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { educationService } from '../services/educationService';
import { AdminEnterpriseAnalytics } from '../types/education';

export const InstitutionAnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AdminEnterpriseAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    educationService
      .getAdminAnalytics()
      .then((res) => {
        if (mounted) setAnalytics(res);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading || !analytics) {
    return (
      <div className="p-6 text-xs text-on-surface-variant">
        Loading enterprise campus telemetry...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" /> Enterprise Campus Telemetry & Audits
        </h2>
        <p className="text-xs text-on-surface-variant mt-1">
          Live institution-wide virtual laboratory runs, assessment throughput, and governance counts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Registered Accounts"
          value={`${analytics.totalUsers}`}
          subtitle={`${analytics.activeUsers} active • ${analytics.suspendedUsers} suspended`}
          icon={<Users className="w-4 h-4 text-primary" />}
        />
        <StatCard
          title="Virtual Experiments Saved"
          value={`${analytics.totalExperimentsRun}`}
          subtitle={`${analytics.totalSubmissions} lab submissions`}
          icon={<HardDrive className="w-4 h-4 text-secondary" />}
        />
        <StatCard
          title="Quiz Assessments Run"
          value={`${analytics.totalQuizAttempts}`}
          subtitle={
            analytics.meanQuizScorePercent !== null && analytics.meanQuizScorePercent !== undefined
              ? `Mean campus score: ${analytics.meanQuizScorePercent}%`
              : 'No graded quizzes yet'
          }
          icon={<Activity className="w-4 h-4 text-emerald-500" />}
        />
        <StatCard
          title="Audit Events Logged"
          value={`${analytics.totalAuditEvents}`}
          subtitle={`${analytics.totalCourses} courses • ${analytics.totalAssignments} assignments`}
          icon={<ShieldCheck className="w-4 h-4 text-amber-500" />}
        />
      </div>

      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-on-surface">Role Provision Distribution</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {analytics.roleBreakdown.map((item) => (
            <div
              key={item.role}
              className="p-3 rounded-lg bg-surface-container-low border border-surface-container flex items-center justify-between"
            >
              <span className="capitalize font-semibold text-on-surface">{item.role}</span>
              <span className="font-mono font-bold text-primary">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

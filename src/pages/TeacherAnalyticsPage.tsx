import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Award, Layers } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { educationService } from '../services/educationService';
import { TeacherAnalyticsOverview } from '../types/education';

export const TeacherAnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<TeacherAnalyticsOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    educationService
      .getTeacherAnalytics()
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
      <div className="p-6 text-xs text-slate-400">
        Loading cohort psychometrics and domain analytics...
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-teal-500" /> Cohort Psychometrics & ACS Analytics
        </h2>
        <p className="text-xs text-on-surface-variant mt-1">
          Live cohort performance computed across graded laboratory submissions and ACS chemistry domain quizzes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Mean Lab Score"
          value={analytics.meanSubmissionScore !== null && analytics.meanSubmissionScore !== undefined ? `${analytics.meanSubmissionScore}%` : '—'}
          subtitle={`${analytics.gradedSubmissions} / ${analytics.totalSubmissions} submissions graded`}
          isPositive={(analytics.meanSubmissionScore ?? 0) >= 75}
          icon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
        />
        <StatCard
          title="Mean Quiz Score"
          value={analytics.meanQuizScore !== null && analytics.meanQuizScore !== undefined ? `${analytics.meanQuizScore}%` : '—'}
          subtitle={analytics.quizPassRate !== null && analytics.quizPassRate !== undefined ? `${analytics.quizPassRate}% pass rate (>=70%)` : 'No quiz attempts yet'}
          icon={<Award className="w-4 h-4 text-teal-500" />}
        />
        <StatCard
          title="Managed Courses"
          value={`${analytics.totalCourses}`}
          subtitle={`${analytics.totalEnrolledStudents} enrolled students`}
          icon={<Layers className="w-4 h-4 text-primary" />}
        />
        <StatCard
          title="Active Domains"
          value={`${analytics.domainBreakdown.length}`}
          subtitle="Domains with quiz telemetry"
          icon={<BarChart3 className="w-4 h-4 text-amber-500" />}
        />
      </div>

      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-on-surface">Chemistry Domain Cohort Breakdown</h3>
        {analytics.domainBreakdown.length === 0 ? (
          <p className="text-xs text-on-surface-variant">
            No student quiz attempts recorded for your cohorts yet. Telemetry updates automatically as students submit assessments.
          </p>
        ) : (
          <div className="space-y-3 text-xs">
            {analytics.domainBreakdown.map((d) => (
              <div
                key={d.domain}
                className="p-3 bg-surface-container-low rounded-lg border border-surface-container flex justify-between items-center"
              >
                <div>
                  <span className="font-semibold text-on-surface">{d.domain}</span>
                  <span className="ml-2 text-outline">({d.attemptsCount} attempts)</span>
                </div>
                <div className="font-mono font-bold text-primary">
                  Mean: {d.meanScorePercent}% • Pass: {d.passRatePercent}%
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {analytics.courses.length > 0 && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-on-surface">Per-Course Grade Telemetry</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {analytics.courses.map((c) => (
              <div
                key={c.courseId}
                className="p-3 rounded-lg bg-surface-container-low border border-surface-container flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-on-surface">{c.courseCode}: {c.title}</div>
                  <div className="text-outline">{c.enrolledCount} enrolled • {c.submissionsCount} submissions</div>
                </div>
                <span className="font-mono font-bold text-secondary">
                  {c.meanScorePercent !== null && c.meanScorePercent !== undefined ? `${c.meanScorePercent}%` : 'Ungraded'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { TrendingUp, Award, BookOpen, Target, Trophy, Clock } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  AchievementBadge,
  quizService,
  StudentMasteryOverview,
} from '../services/quizService';

export const StudentProgressPage: React.FC = () => {
  const [overview, setOverview] = useState<StudentMasteryOverview | null>(null);
  const [achievements, setAchievements] = useState<AchievementBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      quizService.getMasteryOverview(),
      quizService.listAchievements(),
    ])
      .then(([masteryData, badgeData]) => {
        if (!mounted) return;
        setOverview(masteryData);
        setAchievements(badgeData);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading || !overview) {
    return (
      <div className="p-8 max-w-7xl mx-auto text-slate-400 text-sm">
        Loading persisted mastery telemetry...
      </div>
    );
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-400" /> Academic Mastery & Telemetry
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Persistent domain competency telemetry benchmarked against American Chemical Society (ACS) topics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Estimated Chemistry GPA"
          value={overview.totalAttempts > 0 ? overview.estimatedGpa.toFixed(2) : '—'}
          isPositive={overview.estimatedGpa >= 3.0}
          subtitle={overview.totalAttempts > 0 ? `${overview.overallMasteryPercent}% overall mastery` : 'Complete a quiz to calibrate'}
          icon={<Award className="w-4 h-4 text-amber-400" />}
        />
        <StatCard
          title="Quizzes Completed"
          value={`${overview.totalAttempts}`}
          subtitle={`${overview.domains.filter((d) => d.attemptsCount > 0).length} / ${overview.domains.length} domains assessed`}
          icon={<BookOpen className="w-4 h-4 text-sky-400" />}
        />
        <StatCard
          title="Achievement XP"
          value={`${overview.totalXp} XP`}
          subtitle={`${unlockedCount} / ${achievements.length} badges unlocked`}
          icon={<Trophy className="w-4 h-4 text-emerald-400" />}
        />
        <StatCard
          title="Estimated ACS Standing"
          value={overview.totalAttempts > 0 ? `${overview.acsPercentileEstimate}th` : 'Pending'}
          subtitle={overview.totalAttempts > 0 ? 'Self-assessment benchmark' : 'Requires >= 1 quiz submission'}
          isPositive={overview.acsPercentileEstimate >= 75}
          icon={<Target className="w-4 h-4 text-teal-400" />}
        />
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-5">
        <h3 className="text-sm font-semibold text-slate-200">Domain Competency Diagnostic Breakdown</h3>
        <div className="space-y-4">
          {overview.domains.map((d) => (
            <div key={d.domain} className="p-4 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-white">{d.domain}</span>
                <span className="font-mono text-teal-400 font-bold">
                  {d.masteryPercent}% • {d.statusLabel} ({d.attemptsCount} {d.attemptsCount === 1 ? 'attempt' : 'attempts'})
                </span>
              </div>
              <ProgressBar value={d.masteryPercent} color={d.masteryPercent >= 85 ? 'teal' : 'primary'} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" /> Recent Graded Attempts
          </h3>
          {overview.recentAttempts.length === 0 ? (
            <p className="text-xs text-slate-400">
              No graded quiz submissions recorded yet. Open Practice & Quizzes to record your first assessment.
            </p>
          ) : (
            <div className="space-y-2.5">
              {overview.recentAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{attempt.quizTitle}</div>
                    <div className="text-slate-400">{attempt.courseCode} • {attempt.domain}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-teal-400 font-bold">{attempt.scorePercent}%</div>
                    <div className="text-slate-500">{attempt.earnedPoints}/{attempt.maxPoints} pts</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" /> Chemistry Milestones & Badges
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((badge) => (
              <div
                key={badge.badgeCode}
                className={`p-3 rounded-lg border text-xs ${
                  badge.unlocked
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 opacity-75'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{badge.title}</span>
                  <span className="font-mono text-[11px]">{badge.xpReward} XP</span>
                </div>
                <p className="mt-1 text-[11px] opacity-90">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

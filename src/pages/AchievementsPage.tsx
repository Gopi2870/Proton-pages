import React, { useEffect, useState } from 'react';
import { Award, Trophy, Zap, CheckCircle2, Lock } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import {
  AchievementBadge,
  quizService,
  StudentMasteryOverview,
} from '../services/quizService';

type BadgeFilter = 'all' | 'unlocked' | 'locked';

export const AchievementsPage: React.FC = () => {
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [overview, setOverview] = useState<StudentMasteryOverview | null>(null);
  const [filter, setFilter] = useState<BadgeFilter>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      quizService.listAchievements(),
      quizService.getMasteryOverview(),
    ])
      .then(([badgeList, mastery]) => {
        if (!mounted) return;
        setBadges(badgeList);
        setOverview(mastery);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto text-slate-400 text-sm">
        Loading persisted chemistry achievements...
      </div>
    );
  }

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const totalXp = overview?.totalXp ?? 0;
  const scholarLevel = Math.floor(totalXp / 250) + 1;
  const visibleBadges = badges.filter((b) => {
    if (filter === 'unlocked') return b.unlocked;
    if (filter === 'locked') return !b.unlocked;
    return true;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" /> Chemistry Honours & Badges
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Verified milestones unlocked automatically from graded chemistry assessments and domain mastery.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs">
          {(['all', 'unlocked', 'locked'] as BadgeFilter[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`px-3 py-1 rounded capitalize font-semibold transition ${
                filter === mode
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total XP Earned"
          value={`${totalXp} XP`}
          subtitle={`Scholar Level ${scholarLevel}`}
          isPositive={totalXp > 0}
          icon={<Zap className="w-4 h-4 text-amber-400" />}
        />
        <StatCard
          title="Badges Unlocked"
          value={`${unlockedCount} / ${badges.length}`}
          subtitle={badges.length > 0 ? `${Math.round((unlockedCount / badges.length) * 100)}% earned` : 'Catalog synced'}
          icon={<Award className="w-4 h-4 text-primary-400" />}
        />
        <StatCard
          title="Completed Quizzes"
          value={`${overview?.totalAttempts ?? 0}`}
          subtitle={`Overall mastery: ${overview?.overallMasteryPercent ?? 0}%`}
          icon={<Trophy className="w-4 h-4 text-teal-400" />}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleBadges.length === 0 ? (
          <div className="md:col-span-2 p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
            No badges match the current filter yet. Complete graded assessments in Practice & Quizzes to unlock milestones.
          </div>
        ) : (
          visibleBadges.map((badge) => (
            <div
              key={badge.badgeCode}
              className={`p-5 rounded-xl border flex items-start gap-4 transition ${
                badge.unlocked
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : 'bg-slate-900/60 border-slate-800 opacity-80'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                  badge.unlocked
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                {badge.unlocked ? <CheckCircle2 className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{badge.title}</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold">
                    +{badge.xpReward} XP
                  </span>
                </div>
                <p className="text-xs text-slate-400">{badge.description}</p>
                <div className="pt-2 text-[10px] text-slate-500 flex justify-between">
                  <span>Category: {badge.category}</span>
                  <span>
                    {badge.unlocked && badge.unlockedAt
                      ? `Unlocked ${new Date(badge.unlockedAt).toLocaleDateString()}`
                      : 'Locked'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

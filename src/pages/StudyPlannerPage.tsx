import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Sparkles, Brain, Trash2, Plus, RotateCcw } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import {
  FlashcardItem,
  studyPlannerService,
  StudyPlannerOverview,
  StudyTaskItem,
  TaskPriority,
} from '../services/studyPlannerService';

export const StudyPlannerPage: React.FC = () => {
  const [overview, setOverview] = useState<StudyPlannerOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // New study task form state
  const [courseCode, setCourseCode] = useState('CHEM 204');
  const [topic, setTopic] = useState('');
  const [timeWindow, setTimeWindow] = useState('18:00 - 19:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [priority, setPriority] = useState<TaskPriority>('Medium');

  // SM-2 flashcard drill state
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const loadPlanner = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await studyPlannerService.getOverview();
      setOverview(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlanner();
  }, [loadPlanner]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    await studyPlannerService.createTask({
      courseCode,
      topic: topic.trim(),
      timeWindow,
      durationMinutes,
      priority,
    });
    setTopic('');
    setShowAddForm(false);
    await loadPlanner();
  };

  const handleToggle = async (task: StudyTaskItem) => {
    await studyPlannerService.toggleTask(task);
    await loadPlanner();
  };

  const handleDelete = async (taskId: string) => {
    await studyPlannerService.deleteTask(taskId);
    await loadPlanner();
  };

  const dueCards: FlashcardItem[] = overview
    ? overview.flashcards.filter((c) => c.isDue)
    : [];
  const activeDeck: FlashcardItem[] =
    dueCards.length > 0 ? dueCards : overview?.flashcards ?? [];
  const currentCard = activeDeck[activeCardIdx % Math.max(1, activeDeck.length)];

  const handleRateCard = async (quality: number) => {
    if (!currentCard) return;
    const res = await studyPlannerService.reviewFlashcard(currentCard.cardId, quality);
    setReviewNotice(
      `Scheduled next review in ${res.intervalDays} day${res.intervalDays === 1 ? '' : 's'} (EF ${res.easinessFactor.toFixed(2)}).`
    );
    setRevealed(false);
    setActiveCardIdx((prev) => prev + 1);
    await loadPlanner();
  };

  if (isLoading || !overview) {
    return (
      <div className="p-8 max-w-7xl mx-auto text-slate-400 text-sm">
        Loading cognitive study planner...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary-400" /> Cognitive Study Planner & SM-2 Deck
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Persisted study timetable paired with SuperMemo-2 spaced repetition recall scheduling.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 text-white transition flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          {showAddForm ? 'Cancel' : 'Add Study Block'}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddTask}
          className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Course</label>
            <input
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">Study Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Crystal Field Stabilization Energy drill"
              className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
              required
              minLength={3}
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Time / Duration (min)</label>
            <div className="flex gap-2">
              <input
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-28 px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="number"
                min={5}
                max={480}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-20 px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="px-2.5 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Planned Study Target"
          value={`${(overview.plannedMinutes / 60).toFixed(1)} hrs`}
          subtitle={`${(overview.completedMinutes / 60).toFixed(1)} hrs completed (${overview.completedTasksCount}/${overview.totalTasksCount} blocks)`}
          icon={<Clock className="w-4 h-4 text-teal-400" />}
        />
        <StatCard
          title="Flashcards Due Today"
          value={`${overview.dueFlashcardsCount}`}
          subtitle={`${overview.flashcards.length} curated ACS cards in deck`}
          icon={<Brain className="w-4 h-4 text-amber-400" />}
        />
        <StatCard
          title="Completion Ratio"
          value={
            overview.totalTasksCount > 0
              ? `${Math.round((overview.completedTasksCount / overview.totalTasksCount) * 100)}%`
              : '0%'
          }
          subtitle="Active session blocks"
          icon={<Sparkles className="w-4 h-4 text-primary-400" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Study Blocks Table */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-200">Scheduled Chemistry Study Blocks</h3>
            <span className="text-xs text-slate-400">{overview.totalTasksCount} scheduled</span>
          </div>
          <div className="divide-y divide-slate-800/60">
            {overview.tasks.map((task) => (
              <div
                key={task.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/20 transition"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggle(task)}
                    className="mt-1 rounded border-slate-700 bg-slate-900 text-primary-600 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-teal-400 font-semibold">
                        {task.courseCode}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                        }`}
                      >
                        {task.topic}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-3">
                      <span>{task.timeWindow}</span>
                      <span>• {task.durationMinutes} mins</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                      task.priority === 'High'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    title="Delete study block"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SM-2 Flashcard Recall Drill */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Brain className="w-4 h-4 text-teal-400" /> SM-2 Spaced Repetition Drill
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              {dueCards.length > 0 ? `${dueCards.length} due` : 'All caught up'}
            </span>
          </div>

          {reviewNotice && (
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs">
              {reviewNotice}
            </div>
          )}

          {currentCard && (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono text-teal-400">{currentCard.courseCode} • {currentCard.domain}</span>
                <span>Reps: {currentCard.repetitions} • EF: {currentCard.easinessFactor.toFixed(2)}</span>
              </div>

              <p className="text-sm font-semibold text-white leading-relaxed">
                {currentCard.frontPrompt}
              </p>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="w-full py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reveal Scientific Answer
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 leading-relaxed">
                    {currentCard.backAnswer}
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-slate-400">Rate recall quality (SM-2 scheduler):</div>
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => handleRateCard(1)}
                        className="py-1.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-semibold hover:bg-rose-500/25"
                      >
                        Again (1)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRateCard(3)}
                        className="py-1.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold hover:bg-amber-500/25"
                      >
                        Hard (3)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRateCard(4)}
                        className="py-1.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[11px] font-semibold hover:bg-sky-500/25"
                      >
                        Good (4)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRateCard(5)}
                        className="py-1.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold hover:bg-emerald-500/25"
                      >
                        Easy (5)
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

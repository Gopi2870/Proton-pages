/**
 * Quiz, Mastery Telemetry & Achievement Service
 * Connects QuizView and StudentProgressPage to /api/v1/education quiz endpoints with deterministic fallback.
 */
import { apiClient, FORCE_MOCKS } from './api';
import { QUIZ_ASSESSMENT_DATA } from '../data/quizData';

export interface QuizOptionItem {
  id: string;
  label: string;
  nomenclature: string;
  rationale?: string;
  isCorrect?: boolean;
}

export interface QuizQuestionItem {
  id: string;
  number: number;
  topic: string;
  subtopic: string;
  difficulty: string;
  points: number;
  prompt: string;
  hint: string;
  options: QuizOptionItem[];
}

export interface QuizSummaryItem {
  id: string;
  title: string;
  courseCode: string;
  domain: string;
  description: string;
  difficulty: string;
  totalQuestions: number;
  totalPoints: number;
  timeLimitSeconds: number;
}

export interface QuizDetailItem extends QuizSummaryItem {
  questions: QuizQuestionItem[];
}

export interface QuestionCheckResult {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  correctOptionId: string;
  rationale: string;
  pointsPossible: number;
}

export interface AchievementBadge {
  badgeCode: string;
  title: string;
  description: string;
  category: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string | null;
}

export interface QuestionResultItem {
  questionId: string;
  number: number;
  topic: string;
  selectedOptionId: string | null;
  correctOptionId: string;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  rationale: string;
}

export interface QuizAttemptResult {
  id: string;
  quizId: string;
  quizTitle: string;
  courseCode: string;
  domain: string;
  earnedPoints: number;
  maxPoints: number;
  scorePercent: number;
  gradeTier: string;
  timeSpentSeconds: number;
  submittedAt: string;
  newlyUnlockedBadges: AchievementBadge[];
  questionResults: QuestionResultItem[];
}

export interface QuizAttemptHistoryItem {
  id: string;
  quizId: string;
  quizTitle: string;
  courseCode: string;
  domain: string;
  earnedPoints: number;
  maxPoints: number;
  scorePercent: number;
  timeSpentSeconds: number;
  submittedAt: string;
}

export interface DomainMasteryItem {
  domain: string;
  attemptsCount: number;
  correctCount: number;
  totalQuestionsSeen: number;
  masteryPercent: number;
  statusLabel: string;
  updatedAt?: string | null;
}

export interface StudentMasteryOverview {
  overallMasteryPercent: number;
  estimatedGpa: number;
  acsPercentileEstimate: number;
  totalAttempts: number;
  totalXp: number;
  domains: DomainMasteryItem[];
  recommendedQuizIds: string[];
  recentAttempts: QuizAttemptHistoryItem[];
}

interface RawQuizSummary {
  id: string;
  title: string;
  course_code: string;
  domain: string;
  description: string;
  difficulty: string;
  total_questions: number;
  total_points: number;
  time_limit_seconds: number;
}

interface RawQuizDetail extends RawQuizSummary {
  questions: QuizQuestionItem[];
}

interface RawQuestionCheckResponse {
  question_id: string;
  selected_option_id: string;
  is_correct: boolean;
  correct_option_id: string;
  rationale: string;
  points_possible: number;
}

interface RawAchievement {
  badge_code: string;
  title: string;
  description: string;
  category: string;
  xp_reward: number;
  unlocked: boolean;
  unlocked_at?: string | null;
}

interface RawQuestionResult {
  question_id: string;
  number: number;
  topic: string;
  selected_option_id: string | null;
  correct_option_id: string;
  is_correct: boolean;
  earned_points: number;
  max_points: number;
  rationale: string;
}

interface RawQuizAttemptOut {
  id: string;
  quiz_id: string;
  quiz_title: string;
  course_code: string;
  domain: string;
  earned_points: number;
  max_points: number;
  score_percent: number;
  grade_tier: string;
  time_spent_seconds: number;
  submitted_at: string;
  newly_unlocked_badges: RawAchievement[];
  question_results: RawQuestionResult[];
}

interface RawMasteryOverview {
  overall_mastery_percent: number;
  estimated_gpa: number;
  acs_percentile_estimate: number;
  total_attempts: number;
  total_xp: number;
  domains: Array<{
    domain: string;
    attempts_count: number;
    correct_count: number;
    total_questions_seen: number;
    mastery_percent: number;
    status_label: string;
    updated_at?: string | null;
  }>;
  recommended_quiz_ids: string[];
  recent_attempts: Array<{
    id: string;
    quiz_id: string;
    quiz_title: string;
    course_code: string;
    domain: string;
    earned_points: number;
    max_points: number;
    score_percent: number;
    time_spent_seconds: number;
    submitted_at: string;
  }>;
}

const FALLBACK_QUIZ_SUMMARY: QuizSummaryItem = {
  id: QUIZ_ASSESSMENT_DATA.id,
  title: QUIZ_ASSESSMENT_DATA.title,
  courseCode: QUIZ_ASSESSMENT_DATA.courseCode,
  domain: 'Organic Reaction Mechanisms',
  description: 'Nucleophilic substitution, orbital hybridization, conformations, and polarimetry.',
  difficulty: 'Intermediate',
  totalQuestions: QUIZ_ASSESSMENT_DATA.questions.length,
  totalPoints: QUIZ_ASSESSMENT_DATA.questions.reduce((acc, q) => acc + q.points, 0),
  timeLimitSeconds: QUIZ_ASSESSMENT_DATA.timeRemainingSeconds,
};

const FALLBACK_QUIZ_DETAIL: QuizDetailItem = {
  ...FALLBACK_QUIZ_SUMMARY,
  questions: QUIZ_ASSESSMENT_DATA.questions.map((q) => ({
    id: q.id,
    number: q.number,
    topic: q.topic,
    subtopic: q.subtopic,
    difficulty: q.difficulty,
    points: q.points,
    prompt: q.prompt,
    hint: q.hint,
    options: q.options.map((o) => ({
      id: o.id,
      label: o.label,
      nomenclature: o.nomenclature,
      rationale: o.rationale,
      isCorrect: o.isCorrect,
    })),
  })),
};

const FALLBACK_MASTERY: StudentMasteryOverview = {
  overallMasteryPercent: 0,
  estimatedGpa: 0,
  acsPercentileEstimate: 0,
  totalAttempts: 0,
  totalXp: 0,
  domains: [
    { domain: 'Organic Reaction Mechanisms', attemptsCount: 0, correctCount: 0, totalQuestionsSeen: 0, masteryPercent: 0, statusLabel: 'Unassessed' },
    { domain: 'Thermodynamics & Kinetics', attemptsCount: 0, correctCount: 0, totalQuestionsSeen: 0, masteryPercent: 0, statusLabel: 'Unassessed' },
    { domain: 'Acid-Base & Equilibrium', attemptsCount: 0, correctCount: 0, totalQuestionsSeen: 0, masteryPercent: 0, statusLabel: 'Unassessed' },
    { domain: 'Spectroscopic Structure Elucidation', attemptsCount: 0, correctCount: 0, totalQuestionsSeen: 0, masteryPercent: 0, statusLabel: 'Unassessed' },
    { domain: 'Inorganic & Quantum Chemistry', attemptsCount: 0, correctCount: 0, totalQuestionsSeen: 0, masteryPercent: 0, statusLabel: 'Unassessed' },
  ],
  recommendedQuizIds: ['quiz-sn2-mechanisms'],
  recentAttempts: [],
};

const mapSummary = (raw: RawQuizSummary): QuizSummaryItem => ({
  id: raw.id,
  title: raw.title,
  courseCode: raw.course_code,
  domain: raw.domain,
  description: raw.description,
  difficulty: raw.difficulty,
  totalQuestions: raw.total_questions,
  totalPoints: raw.total_points,
  timeLimitSeconds: raw.time_limit_seconds,
});

const mapAchievement = (raw: RawAchievement): AchievementBadge => ({
  badgeCode: raw.badge_code,
  title: raw.title,
  description: raw.description,
  category: raw.category,
  xpReward: raw.xp_reward,
  unlocked: raw.unlocked,
  unlockedAt: raw.unlocked_at,
});

const mapMastery = (raw: RawMasteryOverview): StudentMasteryOverview => ({
  overallMasteryPercent: raw.overall_mastery_percent,
  estimatedGpa: raw.estimated_gpa,
  acsPercentileEstimate: raw.acs_percentile_estimate,
  totalAttempts: raw.total_attempts,
  totalXp: raw.total_xp,
  domains: raw.domains.map((d) => ({
    domain: d.domain,
    attemptsCount: d.attempts_count,
    correctCount: d.correct_count,
    totalQuestionsSeen: d.total_questions_seen,
    masteryPercent: d.mastery_percent,
    statusLabel: d.status_label,
    updatedAt: d.updated_at,
  })),
  recommendedQuizIds: raw.recommended_quiz_ids,
  recentAttempts: raw.recent_attempts.map((a) => ({
    id: a.id,
    quizId: a.quiz_id,
    quizTitle: a.quiz_title,
    courseCode: a.course_code,
    domain: a.domain,
    earnedPoints: a.earned_points,
    maxPoints: a.max_points,
    scorePercent: a.score_percent,
    timeSpentSeconds: a.time_spent_seconds,
    submittedAt: a.submitted_at,
  })),
});

function buildLocalCheckFallback(quizId: string, questionId: string, selectedOptionId: string): QuestionCheckResult {
  const q = QUIZ_ASSESSMENT_DATA.questions.find((item) => item.id === questionId);
  const opt = q?.options.find((o) => o.id === selectedOptionId);
  const correctOpt = q?.options.find((o) => o.isCorrect);
  return {
    questionId: q?.id ?? questionId,
    selectedOptionId,
    isCorrect: Boolean(opt?.isCorrect),
    correctOptionId: correctOpt?.id ?? '',
    rationale: opt?.rationale ?? (quizId === QUIZ_ASSESSMENT_DATA.id ? 'Recorded answer locally.' : 'Offline verification mode.'),
    pointsPossible: q?.points ?? 20,
  };
}

function buildLocalSubmitFallback(
  quiz: QuizDetailItem,
  answers: Record<string, string>,
  timeSpentSeconds: number
): QuizAttemptResult {
  let earned = 0;
  let maxPts = 0;
  const questionResults: QuestionResultItem[] = quiz.questions.map((q) => {
    const selectedId = answers[q.id] ?? null;
    const selectedOpt = q.options.find((o) => o.id === selectedId);
    const correctOpt = q.options.find((o) => o.isCorrect) ?? q.options[0];
    const isCorrect = Boolean(selectedOpt?.isCorrect);
    const pts = isCorrect ? q.points : 0;
    earned += pts;
    maxPts += q.points;
    return {
      questionId: q.id,
      number: q.number,
      topic: q.topic,
      selectedOptionId: selectedId,
      correctOptionId: correctOpt?.id ?? '',
      isCorrect,
      earnedPoints: pts,
      maxPoints: q.points,
      rationale: selectedOpt?.rationale ?? 'Offline grading mode: connect to FastAPI backend for full answer key.',
    };
  });
  const scorePercent = maxPts > 0 ? Math.round((earned / maxPts) * 1000) / 10 : 0;
  return {
    id: `local-${Date.now()}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    courseCode: quiz.courseCode,
    domain: quiz.domain,
    earnedPoints: earned,
    maxPoints: maxPts,
    scorePercent,
    gradeTier: scorePercent >= 90 ? 'Tier A (Distinction)' : scorePercent >= 80 ? 'Tier B (Proficient)' : 'Tier C (Developing)',
    timeSpentSeconds,
    submittedAt: new Date().toISOString(),
    newlyUnlockedBadges: [],
    questionResults,
  };
}

export const quizService = {
  async listQuizzes(): Promise<QuizSummaryItem[]> {
    if (FORCE_MOCKS) {
      return [FALLBACK_QUIZ_SUMMARY];
    }
    const res = await apiClient.get<RawQuizSummary[]>(
      '/education/quizzes',
      [
        {
          id: FALLBACK_QUIZ_SUMMARY.id,
          title: FALLBACK_QUIZ_SUMMARY.title,
          course_code: FALLBACK_QUIZ_SUMMARY.courseCode,
          domain: FALLBACK_QUIZ_SUMMARY.domain,
          description: FALLBACK_QUIZ_SUMMARY.description,
          difficulty: FALLBACK_QUIZ_SUMMARY.difficulty,
          total_questions: FALLBACK_QUIZ_SUMMARY.totalQuestions,
          total_points: FALLBACK_QUIZ_SUMMARY.totalPoints,
          time_limit_seconds: FALLBACK_QUIZ_SUMMARY.timeLimitSeconds,
        },
      ]
    );
    return (res.data || []).map(mapSummary);
  },

  async getQuiz(quizId: string): Promise<QuizDetailItem> {
    if (FORCE_MOCKS) {
      return FALLBACK_QUIZ_DETAIL;
    }
    const fallbackRaw: RawQuizDetail = {
      id: FALLBACK_QUIZ_DETAIL.id,
      title: FALLBACK_QUIZ_DETAIL.title,
      course_code: FALLBACK_QUIZ_DETAIL.courseCode,
      domain: FALLBACK_QUIZ_DETAIL.domain,
      description: FALLBACK_QUIZ_DETAIL.description,
      difficulty: FALLBACK_QUIZ_DETAIL.difficulty,
      total_questions: FALLBACK_QUIZ_DETAIL.totalQuestions,
      total_points: FALLBACK_QUIZ_DETAIL.totalPoints,
      time_limit_seconds: FALLBACK_QUIZ_DETAIL.timeLimitSeconds,
      questions: FALLBACK_QUIZ_DETAIL.questions,
    };
    const res = await apiClient.get<RawQuizDetail>(`/education/quizzes/${encodeURIComponent(quizId)}`, fallbackRaw);
    const raw = res.data;
    return {
      ...mapSummary(raw),
      questions: raw.questions,
    };
  },

  async checkQuestion(
    quizId: string,
    questionId: string,
    selectedOptionId: string
  ): Promise<QuestionCheckResult> {
    const fallbackLocal = buildLocalCheckFallback(quizId, questionId, selectedOptionId);
    const res = await apiClient.post<
      { question_id: string; selected_option_id: string },
      RawQuestionCheckResponse
    >(
      `/education/quizzes/${encodeURIComponent(quizId)}/check`,
      { question_id: questionId, selected_option_id: selectedOptionId },
      {
        question_id: fallbackLocal.questionId,
        selected_option_id: fallbackLocal.selectedOptionId,
        is_correct: fallbackLocal.isCorrect,
        correct_option_id: fallbackLocal.correctOptionId,
        rationale: fallbackLocal.rationale,
        points_possible: fallbackLocal.pointsPossible,
      }
    );
    const raw = res.data;
    return {
      questionId: raw.question_id,
      selectedOptionId: raw.selected_option_id,
      isCorrect: raw.is_correct,
      correctOptionId: raw.correct_option_id,
      rationale: raw.rationale,
      pointsPossible: raw.points_possible,
    };
  },

  async submitQuiz(
    quiz: QuizDetailItem,
    answers: Record<string, string>,
    timeSpentSeconds: number
  ): Promise<QuizAttemptResult> {
    const localAttempt = buildLocalSubmitFallback(quiz, answers, timeSpentSeconds);
    const fallbackRaw: RawQuizAttemptOut = {
      id: localAttempt.id,
      quiz_id: localAttempt.quizId,
      quiz_title: localAttempt.quizTitle,
      course_code: localAttempt.courseCode,
      domain: localAttempt.domain,
      earned_points: localAttempt.earnedPoints,
      max_points: localAttempt.maxPoints,
      score_percent: localAttempt.scorePercent,
      grade_tier: localAttempt.gradeTier,
      time_spent_seconds: localAttempt.timeSpentSeconds,
      submitted_at: localAttempt.submittedAt,
      newly_unlocked_badges: [],
      question_results: localAttempt.questionResults.map((r) => ({
        question_id: r.questionId,
        number: r.number,
        topic: r.topic,
        selected_option_id: r.selectedOptionId,
        correct_option_id: r.correctOptionId,
        is_correct: r.isCorrect,
        earned_points: r.earnedPoints,
        max_points: r.maxPoints,
        rationale: r.rationale,
      })),
    };
    const res = await apiClient.post<
      { answers: Record<string, string>; time_spent_seconds: number },
      RawQuizAttemptOut
    >(
      `/education/quizzes/${encodeURIComponent(quiz.id)}/submit`,
      { answers, time_spent_seconds: timeSpentSeconds },
      fallbackRaw
    );
    const raw = res.data;
    return {
      id: raw.id,
      quizId: raw.quiz_id,
      quizTitle: raw.quiz_title,
      courseCode: raw.course_code,
      domain: raw.domain,
      earnedPoints: raw.earned_points,
      maxPoints: raw.max_points,
      scorePercent: raw.score_percent,
      gradeTier: raw.grade_tier,
      timeSpentSeconds: raw.time_spent_seconds,
      submittedAt: raw.submitted_at,
      newlyUnlockedBadges: (raw.newly_unlocked_badges || []).map(mapAchievement),
      questionResults: (raw.question_results || []).map((r) => ({
        questionId: r.question_id,
        number: r.number,
        topic: r.topic,
        selectedOptionId: r.selected_option_id,
        correctOptionId: r.correct_option_id,
        isCorrect: r.is_correct,
        earnedPoints: r.earned_points,
        maxPoints: r.max_points,
        rationale: r.rationale,
      })),
    };
  },

  async getMasteryOverview(): Promise<StudentMasteryOverview> {
    const res = await apiClient.get<RawMasteryOverview>(
      '/education/student/mastery',
      {
        overall_mastery_percent: FALLBACK_MASTERY.overallMasteryPercent,
        estimated_gpa: FALLBACK_MASTERY.estimatedGpa,
        acs_percentile_estimate: FALLBACK_MASTERY.acsPercentileEstimate,
        total_attempts: FALLBACK_MASTERY.totalAttempts,
        total_xp: FALLBACK_MASTERY.totalXp,
        domains: FALLBACK_MASTERY.domains.map((d) => ({
          domain: d.domain,
          attempts_count: d.attemptsCount,
          correct_count: d.correctCount,
          total_questions_seen: d.totalQuestionsSeen,
          mastery_percent: d.masteryPercent,
          status_label: d.statusLabel,
          updated_at: d.updatedAt,
        })),
        recommended_quiz_ids: FALLBACK_MASTERY.recommendedQuizIds,
        recent_attempts: [],
      }
    );
    return mapMastery(res.data);
  },

  async listAchievements(): Promise<AchievementBadge[]> {
    const res = await apiClient.get<RawAchievement[]>('/education/student/achievements', []);
    return (res.data || []).map(mapAchievement);
  },
};

/**
 * Study Planner & SM-2 Spaced Repetition Flashcard Service
 */
import { apiClient, FORCE_MOCKS } from './api';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface StudyTaskItem {
  id: string;
  courseCode: string;
  topic: string;
  timeWindow: string;
  durationMinutes: number;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

export interface FlashcardItem {
  cardId: string;
  domain: string;
  courseCode: string;
  frontPrompt: string;
  backAnswer: string;
  repetitions: number;
  intervalDays: number;
  easinessFactor: number;
  isDue: boolean;
  nextReviewAt?: string | null;
}

export interface StudyPlannerOverview {
  plannedMinutes: number;
  completedMinutes: number;
  completedTasksCount: number;
  totalTasksCount: number;
  dueFlashcardsCount: number;
  tasks: StudyTaskItem[];
  flashcards: FlashcardItem[];
}

export interface CreateStudyTaskInput {
  courseCode: string;
  topic: string;
  timeWindow: string;
  durationMinutes: number;
  priority: TaskPriority;
}

export interface FlashcardReviewResult {
  cardId: string;
  quality: number;
  repetitions: number;
  intervalDays: number;
  easinessFactor: number;
  nextReviewAt: string;
}

interface RawStudyTask {
  id: string;
  course_code: string;
  topic: string;
  time_window: string;
  duration_minutes: number;
  priority: TaskPriority;
  completed: boolean;
  created_at: string;
}

interface RawFlashcard {
  card_id: string;
  domain: string;
  course_code: string;
  front_prompt: string;
  back_answer: string;
  repetitions: number;
  interval_days: number;
  easiness_factor: number;
  is_due: boolean;
  next_review_at?: string | null;
}

interface RawOverview {
  planned_minutes: number;
  completed_minutes: number;
  completed_tasks_count: number;
  total_tasks_count: number;
  due_flashcards_count: number;
  tasks: RawStudyTask[];
  flashcards: RawFlashcard[];
}

interface RawReviewResponse {
  card_id: string;
  quality: number;
  repetitions: number;
  interval_days: number;
  easiness_factor: number;
  next_review_at: string;
}

const mapTask = (raw: RawStudyTask): StudyTaskItem => ({
  id: raw.id,
  courseCode: raw.course_code,
  topic: raw.topic,
  timeWindow: raw.time_window,
  durationMinutes: raw.duration_minutes,
  priority: raw.priority,
  completed: raw.completed,
  createdAt: raw.created_at,
});

const mapFlashcard = (raw: RawFlashcard): FlashcardItem => ({
  cardId: raw.card_id,
  domain: raw.domain,
  courseCode: raw.course_code,
  frontPrompt: raw.front_prompt,
  backAnswer: raw.back_answer,
  repetitions: raw.repetitions,
  intervalDays: raw.interval_days,
  easinessFactor: raw.easiness_factor,
  isDue: raw.is_due,
  nextReviewAt: raw.next_review_at,
});

const FALLBACK_OVERVIEW: RawOverview = {
  planned_minutes: 195,
  completed_minutes: 0,
  completed_tasks_count: 0,
  total_tasks_count: 3,
  due_flashcards_count: 2,
  tasks: [
    {
      id: 'local-task-1',
      course_code: 'CHEM 204',
      topic: 'Compare E1 vs E2 Zaitsev elimination regiochemistry and anti-periplanar geometry',
      time_window: '09:00 - 10:00',
      duration_minutes: 60,
      priority: 'High',
      completed: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 'local-task-2',
      course_code: 'CHEM 102',
      topic: 'Henderson-Hasselbalch polyprotic buffer capacity practice problems',
      time_window: '11:00 - 12:00',
      duration_minutes: 60,
      priority: 'High',
      completed: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 'local-task-3',
      course_code: 'CHEM 331',
      topic: 'Derive thermodynamic Maxwell relations from fundamental differentials',
      time_window: '14:00 - 15:15',
      duration_minutes: 75,
      priority: 'Medium',
      completed: false,
      created_at: new Date().toISOString(),
    },
  ],
  flashcards: [
    {
      card_id: 'fc-sn2-rate',
      domain: 'Organic Reaction Mechanisms',
      course_code: 'CHEM 204',
      front_prompt: 'Write the SN2 rate law and describe the stereochemical consequence at a chiral center.',
      back_answer: 'Rate = k[Substrate][Nucleophile]. Concerted 180-deg backside attack produces 100% Walden inversion.',
      repetitions: 0,
      interval_days: 0,
      easiness_factor: 2.5,
      is_due: true,
    },
    {
      card_id: 'fc-hh-buffer',
      domain: 'Acid-Base & Equilibrium',
      course_code: 'CHEM 102',
      front_prompt: 'State the Henderson-Hasselbalch equation and effective pH buffering window.',
      back_answer: 'pH = pKa + log10([A-]/[HA]); effective buffer range is pKa +/- 1.0 unit.',
      repetitions: 0,
      interval_days: 0,
      easiness_factor: 2.5,
      is_due: true,
    },
  ],
};

export const studyPlannerService = {
  async getOverview(): Promise<StudyPlannerOverview> {
    const raw = FORCE_MOCKS
      ? FALLBACK_OVERVIEW
      : (await apiClient.get<RawOverview>('/education/student/study-plan', FALLBACK_OVERVIEW)).data;

    return {
      plannedMinutes: raw.planned_minutes,
      completedMinutes: raw.completed_minutes,
      completedTasksCount: raw.completed_tasks_count,
      totalTasksCount: raw.total_tasks_count,
      dueFlashcardsCount: raw.due_flashcards_count,
      tasks: (raw.tasks || []).map(mapTask),
      flashcards: (raw.flashcards || []).map(mapFlashcard),
    };
  },

  async createTask(input: CreateStudyTaskInput): Promise<StudyTaskItem> {
    const payload = {
      course_code: input.courseCode,
      topic: input.topic,
      time_window: input.timeWindow,
      duration_minutes: input.durationMinutes,
      priority: input.priority,
    };
    const fallback: RawStudyTask = {
      id: `local-${Date.now()}`,
      ...payload,
      completed: false,
      created_at: new Date().toISOString(),
    };
    const res = await apiClient.post<typeof payload, RawStudyTask>(
      '/education/student/study-plan/tasks',
      payload,
      fallback
    );
    return mapTask(res.data);
  },

  async toggleTask(task: StudyTaskItem): Promise<StudyTaskItem> {
    const fallback: RawStudyTask = {
      id: task.id,
      course_code: task.courseCode,
      topic: task.topic,
      time_window: task.timeWindow,
      duration_minutes: task.durationMinutes,
      priority: task.priority,
      completed: !task.completed,
      created_at: task.createdAt,
    };
    const res = await apiClient.patch<{ completed: boolean }, RawStudyTask>(
      `/education/student/study-plan/tasks/${encodeURIComponent(task.id)}`,
      { completed: !task.completed },
      fallback
    );
    return mapTask(res.data);
  },

  async deleteTask(taskId: string): Promise<boolean> {
    return apiClient.delete(`/education/student/study-plan/tasks/${encodeURIComponent(taskId)}`);
  },

  async reviewFlashcard(cardId: string, quality: number): Promise<FlashcardReviewResult> {
    const nextDate = new Date(Date.now() + (quality >= 3 ? 86400000 : 3600000)).toISOString();
    const fallback: RawReviewResponse = {
      card_id: cardId,
      quality,
      repetitions: quality >= 3 ? 1 : 0,
      interval_days: 1,
      easiness_factor: 2.5,
      next_review_at: nextDate,
    };
    const res = await apiClient.post<{ quality: number }, RawReviewResponse>(
      `/education/student/flashcards/${encodeURIComponent(cardId)}/review`,
      { quality },
      fallback
    );
    return {
      cardId: res.data.card_id,
      quality: res.data.quality,
      repetitions: res.data.repetitions,
      intervalDays: res.data.interval_days,
      easinessFactor: res.data.easiness_factor,
      nextReviewAt: res.data.next_review_at,
    };
  },
};

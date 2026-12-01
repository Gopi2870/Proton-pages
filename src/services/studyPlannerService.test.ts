import { describe, it, expect, vi, beforeEach } from 'vitest';
import { studyPlannerService } from './studyPlannerService';
import { apiClient } from './api';

describe('studyPlannerService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps overview study tasks and SM-2 flashcards accurately', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        planned_minutes: 120,
        completed_minutes: 60,
        completed_tasks_count: 1,
        total_tasks_count: 2,
        due_flashcards_count: 1,
        tasks: [
          {
            id: 't-1',
            course_code: 'CHEM 204',
            topic: 'E2 Stereochemistry',
            time_window: '09:00 - 10:00',
            duration_minutes: 60,
            priority: 'High',
            completed: true,
            created_at: '2026-12-01T00:00:00Z',
          },
        ],
        flashcards: [
          {
            card_id: 'fc-sn2-rate',
            domain: 'Organic Reaction Mechanisms',
            course_code: 'CHEM 204',
            front_prompt: 'SN2 Rate?',
            back_answer: 'Second-order',
            repetitions: 1,
            interval_days: 1,
            easiness_factor: 2.6,
            is_due: false,
            next_review_at: '2026-12-02T00:00:00Z',
          },
        ],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const overview = await studyPlannerService.getOverview();
    expect(overview.plannedMinutes).toBe(120);
    expect(overview.tasks[0].courseCode).toBe('CHEM 204');
    expect(overview.flashcards[0].easinessFactor).toBe(2.6);
  });

  it('creates, toggles, and deletes study tasks', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        id: 'task-new',
        course_code: 'CHEM 331',
        topic: 'Statistical Partition Functions',
        time_window: '16:00 - 17:00',
        duration_minutes: 60,
        priority: 'Medium',
        completed: false,
        created_at: '2026-12-01T00:00:00Z',
      },
      status: 201,
      timestamp: new Date().toISOString(),
    });

    const created = await studyPlannerService.createTask({
      courseCode: 'CHEM 331',
      topic: 'Statistical Partition Functions',
      timeWindow: '16:00 - 17:00',
      durationMinutes: 60,
      priority: 'Medium',
    });
    expect(created.id).toBe('task-new');
    expect(created.completed).toBe(false);

    vi.spyOn(apiClient, 'patch').mockResolvedValueOnce({
      data: {
        id: 'task-new',
        course_code: 'CHEM 331',
        topic: 'Statistical Partition Functions',
        time_window: '16:00 - 17:00',
        duration_minutes: 60,
        priority: 'Medium',
        completed: true,
        created_at: '2026-12-01T00:00:00Z',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const toggled = await studyPlannerService.toggleTask(created);
    expect(toggled.completed).toBe(true);

    vi.spyOn(apiClient, 'delete').mockResolvedValueOnce(true);
    const deleted = await studyPlannerService.deleteTask('task-new');
    expect(deleted).toBe(true);
  });

  it('submits SM-2 flashcard recall review rating', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        card_id: 'fc-sn2-rate',
        quality: 5,
        repetitions: 2,
        interval_days: 6,
        easiness_factor: 2.7,
        next_review_at: '2026-12-07T00:00:00Z',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const review = await studyPlannerService.reviewFlashcard('fc-sn2-rate', 5);
    expect(review.intervalDays).toBe(6);
    expect(review.easinessFactor).toBe(2.7);
  });
});

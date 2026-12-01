import { describe, it, expect, vi, beforeEach } from 'vitest';
import { quizService } from './quizService';
import { apiClient } from './api';

describe('quizService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps quiz summaries cleanly from snake_case API payloads', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: [
        {
          id: 'quiz-thermo-kinetics',
          title: 'Chemical Thermodynamics',
          course_code: 'CHEM 331',
          domain: 'Thermodynamics & Kinetics',
          description: 'Gibbs & kinetics',
          difficulty: 'Intermediate',
          total_questions: 5,
          total_points: 100,
          time_limit_seconds: 1500,
        },
      ],
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const quizzes = await quizService.listQuizzes();
    expect(quizzes).toHaveLength(1);
    expect(quizzes[0].courseCode).toBe('CHEM 331');
    expect(quizzes[0].totalPoints).toBe(100);
  });

  it('checks single question answer and maps rationale fields', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        question_id: 'q-6',
        selected_option_id: 'opt-6-a',
        is_correct: true,
        correct_option_id: 'opt-6-a',
        rationale: 'Backside SN2 inversion',
        points_possible: 20,
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const result = await quizService.checkQuestion('quiz-sn2-mechanisms', 'q-6', 'opt-6-a');
    expect(result.isCorrect).toBe(true);
    expect(result.correctOptionId).toBe('opt-6-a');
    expect(result.rationale).toContain('SN2');
  });

  it('submits quiz answers and maps unlocked badges', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        id: 'attempt-123',
        quiz_id: 'quiz-sn2-mechanisms',
        quiz_title: 'Reaction Mechanisms',
        course_code: 'CHEM 204',
        domain: 'Organic Reaction Mechanisms',
        earned_points: 100,
        max_points: 100,
        score_percent: 100.0,
        grade_tier: 'Tier A (Distinction)',
        time_spent_seconds: 120,
        submitted_at: '2026-12-01T00:00:00Z',
        newly_unlocked_badges: [
          {
            badge_code: 'first-assessment',
            title: 'Laboratory Initiate',
            description: 'Completed first quiz',
            category: 'Milestone',
            xp_reward: 100,
            unlocked: true,
            unlocked_at: '2026-12-01T00:00:00Z',
          },
        ],
        question_results: [],
      },
      status: 201,
      timestamp: new Date().toISOString(),
    });

    const quizDetail = await quizService.getQuiz('quiz-sn2-mechanisms');
    const submitted = await quizService.submitQuiz(quizDetail, { 'q-6': 'opt-6-a' }, 120);
    expect(submitted.scorePercent).toBe(100);
    expect(submitted.newlyUnlockedBadges).toHaveLength(1);
    expect(submitted.newlyUnlockedBadges[0].badgeCode).toBe('first-assessment');
  });

  it('maps student mastery overview metrics accurately', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        overall_mastery_percent: 88.5,
        estimated_gpa: 3.54,
        acs_percentile_estimate: 87,
        total_attempts: 3,
        total_xp: 750,
        domains: [
          {
            domain: 'Organic Reaction Mechanisms',
            attempts_count: 2,
            correct_count: 11,
            total_questions_seen: 12,
            mastery_percent: 91.7,
            status_label: 'Mastery',
          },
        ],
        recommended_quiz_ids: ['quiz-thermo-kinetics'],
        recent_attempts: [],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const overview = await quizService.getMasteryOverview();
    expect(overview.estimatedGpa).toBe(3.54);
    expect(overview.totalXp).toBe(750);
    expect(overview.domains[0].statusLabel).toBe('Mastery');
  });
});

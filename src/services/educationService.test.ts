import { describe, it, expect } from 'vitest';
import { educationService } from './educationService';

describe('EducationService Frontend Client', () => {
  it('fetches student courses and enrollments via fallback', async () => {
    const courses = await educationService.getStudentCourses();
    expect(courses).toBeDefined();
    expect(courses.length).toBeGreaterThanOrEqual(1);
    expect(courses[0].courseCode).toBe('CHEM 101');
    expect(courses[0].studentName).toBe('Elena Rostova');
    expect(courses[0].status).toBe('enrolled');
  });

  it('fetches student lab assignments with filtering support', async () => {
    const assignments = await educationService.getStudentAssignments();
    expect(assignments).toBeDefined();
    expect(assignments.length).toBeGreaterThanOrEqual(2);
    expect(assignments[0].experimentType).toBe('titration');
    expect(assignments[0].maxPoints).toBe(100);
  });

  it('submits a virtual laboratory assignment record', async () => {
    const submission = await educationService.submitLabAssignment('asg-titr-01', 'exp-500', {
      analyteMolarity: 0.1002,
      equivalenceVolume: 25.04
    });
    expect(submission).toBeDefined();
    expect(submission.assignmentId).toBe('asg-titr-01');
    expect(submission.status).toBe('submitted');
  });

  it('fetches teacher cohorts, assignments, and allows grading', async () => {
    const teacherCourses = await educationService.getTeacherCourses();
    expect(teacherCourses.length).toBeGreaterThanOrEqual(1);

    const submissions = await educationService.getTeacherSubmissions();
    expect(submissions.length).toBeGreaterThanOrEqual(1);

    const graded = await educationService.gradeSubmission('sub-002', 95.0, 'Solid thermodynamic calculations.');
    expect(graded.score).toBe(95.0);
    expect(graded.teacherFeedback).toContain('thermodynamic');
  });

  it('fetches administrative user roster and telemetry', async () => {
    const users = await educationService.getAdminUsers();
    expect(users.length).toBeGreaterThanOrEqual(3);
    expect(users.some((u) => u.role === 'admin')).toBe(true);

    const updated = await educationService.updateUserRole('usr-student-02', 'researcher');
    expect(updated.role).toBe('researcher');

    const campusStats = await educationService.getCampusStats();
    expect(campusStats.studentSeatsTotal).toBeGreaterThan(1000);
    expect(campusStats.ferpaCompliant).toBe(true);

    const auditLogs = await educationService.getAuditLogs();
    expect(auditLogs.length).toBeGreaterThanOrEqual(1);
    expect(auditLogs[0].action).toBeDefined();
  });

  it('normalizes snake_case backend payloads into camelCase frontend models', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify([
          {
            id: 'enr-live-1',
            course_id: 'crs-live-1',
            course_code: 'CHEM-401',
            course_title: 'Physical Organic Chemistry',
            student_id: 'stu-1',
            student_name: 'Ada Lovelace',
            status: 'active',
            progress_percent: 88.5,
            grade_letter: 'A',
            enrolled_at: '2026-10-01T00:00:00Z'
          }
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch;

    try {
      const courses = await educationService.getStudentCourses();
      expect(courses[0].courseCode).toBe('CHEM-401');
      expect(courses[0].courseTitle).toBe('Physical Organic Chemistry');
      expect(courses[0].progressPercent).toBe(88.5);
      expect(courses[0].gradeLetter).toBe('A');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('builds formula-safe CSV gradebook exports for teacher roster', () => {
    const csv = educationService.buildGradebookCsv([
      {
        studentId: 'stu-1',
        studentName: '=EVIL()',
        email: 'stu@chem.edu',
        courseId: 'crs-1',
        courseCode: 'CHEM-101',
        courseTitle: 'General Chemistry',
        progressPercent: 72.5,
        gradeLetter: 'B',
        averageQuizScore: 84.0,
        submissionsCount: 2,
        status: 'enrolled',
        interventionNeeded: false,
      },
    ]);
    expect(csv).toContain("\"'=EVIL()\"");
    expect(csv).toContain('CHEM-101');
    expect(csv).toContain('84.0');
  });

  it('maps enterprise admin analytics and builds formula-safe audit CSV', async () => {
    const csv = educationService.buildAuditLogsCsv([
      {
        id: 'log-1',
        actorId: 'adm-1',
        actorName: '+Admin',
        action: 'user_role_updated',
        targetType: 'user',
        targetId: 'usr-9',
        detailsJson: '{"role":"teacher"}',
        createdAt: '2026-12-01T00:00:00Z',
      },
    ]);
    expect(csv).toContain("\"\'+Admin\"");
    expect(csv).toContain('user_role_updated');

    const analytics = await educationService.getAdminAnalytics();
    expect(analytics.roleBreakdown.length).toBeGreaterThan(0);
    expect(typeof analytics.totalUsers).toBe('number');
  });
});

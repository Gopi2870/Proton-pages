/**
 * Education, Dashboards, and Governance API Client Service
 * Connects frontend views to backend FastAPI endpoints with full fallback support.
 */

import { apiClient, API_BASE_URL, tokenStorage } from './api';
import {
  StudentEnrollment,
  LabAssignment,
  LabSubmission,
  AdminUserRecord,
  AuditLogRecord,
  CampusTelemetry,
  AdminEnterpriseAnalytics,
  TeacherStudentRosterItem,
  TeacherAnalyticsOverview,
} from '../types/education';

// ============================================================================
// Fallback Datasets for Offline and Resilient Operation
// ============================================================================

export const FALLBACK_STUDENT_ENROLLMENTS: StudentEnrollment[] = [
  {
    id: 'enr-101',
    courseId: 'crs-chem-101',
    courseCode: 'CHEM 101',
    courseTitle: 'General Chemistry & Quantitative Analysis',
    studentId: 'usr-elena-rostova',
    studentName: 'Elena Rostova',
    status: 'enrolled',
    progressPercent: 78.5,
    gradeLetter: 'A-',
    enrolledAt: '2026-09-01T08:00:00Z'
  },
  {
    id: 'enr-204',
    courseId: 'crs-chem-204',
    courseCode: 'CHEM 204',
    courseTitle: 'Organic Chemistry II: Stereochemistry & Synthesis',
    studentId: 'usr-elena-rostova',
    studentName: 'Elena Rostova',
    status: 'enrolled',
    progressPercent: 68.0,
    gradeLetter: 'B+',
    enrolledAt: '2026-09-01T08:00:00Z'
  },
  {
    id: 'enr-301',
    courseId: 'crs-chem-301',
    courseCode: 'CHEM 301',
    courseTitle: 'Physical Chemistry: Thermodynamics & Kinetics',
    studentId: 'usr-elena-rostova',
    studentName: 'Elena Rostova',
    status: 'enrolled',
    progressPercent: 91.2,
    gradeLetter: 'A',
    enrolledAt: '2026-09-01T08:00:00Z'
  }
];

export const FALLBACK_ASSIGNMENTS: LabAssignment[] = [
  {
    id: 'asg-titr-01',
    courseId: 'crs-chem-101',
    courseCode: 'CHEM 101',
    courseTitle: 'General Chemistry & Quantitative Analysis',
    title: 'Volumetric Titration: Standardization of NaOH & HCl',
    description: 'Determine exact analyte concentration with phenolphthalein colorimetric indicator.',
    experimentType: 'titration',
    maxPoints: 100,
    rubricJson: JSON.stringify({
      equivalencePointAccuracy: 40,
      pHCurveQuality: 30,
      experimentalErrorUnder3Pct: 30
    }),
    dueDate: '2026-10-24T23:59:59Z',
    submissionCount: 42,
    createdAt: '2026-10-01T10:00:00Z'
  },
  {
    id: 'asg-cal-02',
    courseId: 'crs-chem-301',
    courseCode: 'CHEM 301',
    courseTitle: 'Physical Chemistry: Thermodynamics & Kinetics',
    title: 'Calorimetry: Enthalpy of Solution & Bomb Combustion',
    description: 'Measure ΔHsol for ammonium nitrate and combustion heat for benzoic acid standard.',
    experimentType: 'calorimetry',
    maxPoints: 100,
    rubricJson: JSON.stringify({
      temperatureDeltaPrecision: 35,
      heatCapacityCorrection: 35,
      labNotebookCompleteness: 30
    }),
    dueDate: '2026-10-28T23:59:59Z',
    submissionCount: 38,
    createdAt: '2026-10-05T14:30:00Z'
  },
  {
    id: 'asg-mix-03',
    courseId: 'crs-chem-204',
    courseCode: 'CHEM 204',
    courseTitle: 'Organic Chemistry II: Stereochemistry & Synthesis',
    title: 'Nucleophilic Substitution & Solution Mixing Thermodynamics',
    description: 'Predict aqueous solubility and heat of mixing across polar and nonpolar solutes.',
    experimentType: 'mixer',
    maxPoints: 75,
    dueDate: '2026-11-04T23:59:59Z',
    submissionCount: 19,
    createdAt: '2026-10-10T09:00:00Z'
  }
];

export const FALLBACK_SUBMISSIONS: LabSubmission[] = [
  {
    id: 'sub-001',
    assignmentId: 'asg-titr-01',
    assignmentTitle: 'Volumetric Titration: Standardization of NaOH & HCl',
    studentId: 'usr-elena-rostova',
    studentName: 'Elena Rostova',
    experimentRecordId: 'exp-titr-551',
    submissionDataJson: JSON.stringify({
      titrantVolumeUsedMl: 24.95,
      analyteMolarityCalculated: 0.0998,
      indicatorEndpointColor: 'faint pink'
    }),
    status: 'graded',
    score: 98.0,
    maxPoints: 100,
    teacherFeedback: 'Excellent precision! Endpoint detected within 0.05 mL of theoretical equivalence.',
    submittedAt: '2026-10-14T16:22:10Z',
    gradedAt: '2026-10-15T09:15:00Z'
  },
  {
    id: 'sub-002',
    assignmentId: 'asg-cal-02',
    assignmentTitle: 'Calorimetry: Enthalpy of Solution & Bomb Combustion',
    studentId: 'usr-alex-chen',
    studentName: 'Alex Chen',
    experimentRecordId: 'exp-cal-902',
    submissionDataJson: JSON.stringify({
      measuredDeltaT: -3.85,
      calculatedDeltaHsol: 25.8
    }),
    status: 'submitted',
    maxPoints: 100,
    submittedAt: '2026-10-15T19:40:00Z'
  }
];

export const FALLBACK_ADMIN_USERS: AdminUserRecord[] = [
  {
    id: 'usr-admin-01',
    email: 'mendeleev@proton.edu',
    username: 'dean_mendeleev',
    fullName: 'Dean Dmitri Mendeleev',
    role: 'admin',
    institution: 'Proton Institute of Technology',
    department: 'School of Chemical Sciences',
    isActive: true,
    createdAt: '2026-08-01T00:00:00Z'
  },
  {
    id: 'usr-teacher-01',
    email: 'marie.curie@proton.edu',
    username: 'prof_curie',
    fullName: 'Prof. Marie Curie',
    role: 'teacher',
    institution: 'Proton Institute of Technology',
    department: 'Radiochemistry & Physical Chemistry',
    isActive: true,
    createdAt: '2026-08-15T00:00:00Z'
  },
  {
    id: 'usr-student-01',
    email: 'elena.rostova@proton.edu',
    username: 'elena_rostova',
    fullName: 'Elena Rostova',
    role: 'student',
    institution: 'Proton Institute of Technology',
    department: 'Biochemistry & Molecular Biophysics',
    isActive: true,
    createdAt: '2026-09-01T00:00:00Z'
  },
  {
    id: 'usr-student-02',
    email: 'alex.chen@proton.edu',
    username: 'alex_chen',
    fullName: 'Alex Chen',
    role: 'student',
    institution: 'Proton Institute of Technology',
    department: 'Chemical Engineering',
    isActive: true,
    createdAt: '2026-09-02T00:00:00Z'
  }
];

export const FALLBACK_AUDIT_LOGS: AuditLogRecord[] = [
  {
    id: 'log-101',
    actorId: 'usr-admin-01',
    actorName: 'Dean Dmitri Mendeleev',
    action: 'role_update',
    targetType: 'user',
    targetId: 'usr-teacher-01',
    detailsJson: JSON.stringify({ previousRole: 'researcher', newRole: 'teacher' }),
    ipAddress: '192.168.1.10',
    createdAt: '2026-10-15T11:20:00Z'
  },
  {
    id: 'log-102',
    actorId: 'usr-admin-01',
    actorName: 'Dean Dmitri Mendeleev',
    action: 'seat_allocation_expand',
    targetType: 'campus',
    targetId: 'pit-chem-dept',
    detailsJson: JSON.stringify({ expandedSeats: 250, licenseType: 'enterprise_academic' }),
    ipAddress: '192.168.1.10',
    createdAt: '2026-10-14T09:00:00Z'
  }
];

export const FALLBACK_CAMPUS_STATS: CampusTelemetry = {
  totalUsers: 1980,
  studentSeatsAllocated: 1850,
  studentSeatsTotal: 2000,
  facultyCount: 42,
  activeCourses: 14,
  totalExperimentsRun: 142890,
  ferpaCompliant: true
};

// ============================================================================
// Response Mappers (snake_case backend JSON -> camelCase frontend models)
// ============================================================================

function mapEnrollment(raw: any): StudentEnrollment {
  return {
    id: raw.id,
    courseId: raw.courseId ?? raw.course_id,
    courseCode: raw.courseCode ?? raw.course_code,
    courseTitle: raw.courseTitle ?? raw.course_title,
    studentId: raw.studentId ?? raw.student_id,
    studentName: raw.studentName ?? raw.student_name,
    status: raw.status,
    progressPercent: raw.progressPercent ?? raw.progress_percent ?? 0,
    gradeLetter: raw.gradeLetter ?? raw.grade_letter,
    enrolledAt: raw.enrolledAt ?? raw.enrolled_at,
  };
}

function mapAssignment(raw: any): LabAssignment {
  return {
    id: raw.id,
    courseId: raw.courseId ?? raw.course_id,
    courseCode: raw.courseCode ?? raw.course_code,
    courseTitle: raw.courseTitle ?? raw.course_title,
    title: raw.title,
    description: raw.description,
    experimentType: raw.experimentType ?? raw.experiment_type,
    maxPoints: raw.maxPoints ?? raw.max_points ?? 100,
    rubricJson: raw.rubricJson ?? raw.rubric_json,
    dueDate: raw.dueDate ?? raw.due_date,
    submissionCount: raw.submissionCount ?? raw.submission_count,
    createdAt: raw.createdAt ?? raw.created_at,
  };
}

function mapSubmission(raw: any): LabSubmission {
  return {
    id: raw.id,
    assignmentId: raw.assignmentId ?? raw.assignment_id,
    assignmentTitle: raw.assignmentTitle ?? raw.assignment_title,
    studentId: raw.studentId ?? raw.student_id,
    studentName: raw.studentName ?? raw.student_name,
    experimentRecordId: raw.experimentRecordId ?? raw.experiment_record_id,
    submissionDataJson: raw.submissionDataJson ?? raw.submission_data_json,
    status: raw.status,
    score: raw.score,
    maxPoints: raw.maxPoints ?? raw.max_points ?? 100,
    teacherFeedback: raw.teacherFeedback ?? raw.teacher_feedback,
    submittedAt: raw.submittedAt ?? raw.submitted_at,
    gradedAt: raw.gradedAt ?? raw.graded_at,
  };
}

function mapAdminUser(raw: any): AdminUserRecord {
  return {
    id: raw.id,
    email: raw.email,
    username: raw.username,
    fullName: raw.fullName ?? raw.full_name,
    role: raw.role,
    institution: raw.institution,
    department: raw.department,
    isActive: raw.isActive ?? raw.is_active ?? true,
    createdAt: raw.createdAt ?? raw.created_at,
  };
}

function mapAuditLog(raw: any): AuditLogRecord {
  return {
    id: raw.id,
    actorId: raw.actorId ?? raw.actor_id,
    actorName: raw.actorName ?? raw.actor_name,
    action: raw.action,
    targetType: raw.targetType ?? raw.target_type,
    targetId: raw.targetId ?? raw.target_id,
    detailsJson: raw.detailsJson ?? raw.details_json,
    ipAddress: raw.ipAddress ?? raw.ip_address,
    createdAt: raw.createdAt ?? raw.created_at,
  };
}

function mapCampusStats(raw: any): CampusTelemetry {
  return {
    totalUsers: raw.totalUsers ?? raw.total_users ?? 0,
    studentSeatsAllocated: raw.studentSeatsAllocated ?? raw.student_seats_allocated ?? 0,
    studentSeatsTotal: raw.studentSeatsTotal ?? raw.student_seats_total ?? 2000,
    facultyCount: raw.facultyCount ?? raw.faculty_count ?? 0,
    activeCourses: raw.activeCourses ?? raw.active_courses ?? 0,
    totalExperimentsRun: raw.totalExperimentsRun ?? raw.total_experiments_run ?? 0,
    ferpaCompliant: raw.ferpaCompliant ?? raw.ferpa_compliant ?? true,
  };
}

// ============================================================================
// Education Service Implementation
// ============================================================================

export const educationService = {
  // --- Student Methods ---
  async getStudentCourses(): Promise<StudentEnrollment[]> {
    const res = await apiClient.get<any[]>(
      '/education/student/courses',
      FALLBACK_STUDENT_ENROLLMENTS
    );
    return (res.data || []).map(mapEnrollment);
  },

  async getStudentAssignments(courseId?: string): Promise<LabAssignment[]> {
    const endpoint = courseId
      ? `/education/student/assignments?course_id=${encodeURIComponent(courseId)}`
      : '/education/student/assignments';
    const res = await apiClient.get<any[]>(endpoint, FALLBACK_ASSIGNMENTS);
    return (res.data || []).map(mapAssignment);
  },

  async submitLabAssignment(
    assignmentId: string,
    experimentRecordId?: string,
    submissionData?: Record<string, any>
  ): Promise<LabSubmission> {
    const fallbackSubmission: LabSubmission = {
      id: `sub-${Date.now()}`,
      assignmentId,
      studentId: 'usr-elena-rostova',
      studentName: 'Elena Rostova',
      experimentRecordId,
      submissionDataJson: submissionData ? JSON.stringify(submissionData) : undefined,
      status: 'submitted',
      maxPoints: 100,
      submittedAt: new Date().toISOString()
    };

    const res = await apiClient.post<
      { assignment_id: string; experiment_record_id?: string; submission_data_json?: string },
      any
    >(
      `/education/student/assignments/${encodeURIComponent(assignmentId)}/submit`,
      {
        assignment_id: assignmentId,
        experiment_record_id: experimentRecordId,
        submission_data_json: submissionData ? JSON.stringify(submissionData) : undefined
      },
      fallbackSubmission
    );
    return mapSubmission(res.data);
  },

  // --- Teacher Methods ---
  async getTeacherCourses(): Promise<any[]> {
    const fallbackCourses = [
      {
        id: 'crs-chem-101',
        code: 'CHEM 101',
        title: 'General Chemistry & Quantitative Analysis',
        term: 'Fall 2026',
        student_count: 84,
        assignment_count: 5,
        instructor_id: 'usr-teacher-01'
      },
      {
        id: 'crs-chem-204',
        code: 'CHEM 204',
        title: 'Organic Chemistry II',
        term: 'Fall 2026',
        student_count: 58,
        assignment_count: 4,
        instructor_id: 'usr-teacher-01'
      }
    ];
    const res = await apiClient.get<any[]>('/education/teacher/courses', fallbackCourses);
    return res.data;
  },

  async createCourse(course: {
    code: string;
    title: string;
    description?: string;
    term?: string;
  }): Promise<any> {
    const fallback = {
      id: `crs-${Date.now()}`,
      ...course,
      term: course.term || 'Fall 2026',
      instructor_id: 'usr-teacher-01',
      created_at: new Date().toISOString()
    };
    const res = await apiClient.post<typeof course, any>(
      '/education/teacher/courses',
      course,
      fallback
    );
    return res.data;
  },

  async createAssignment(assignment: {
    course_id: string;
    title: string;
    description?: string;
    experiment_type: string;
    max_points: number;
    rubric_json?: string;
    due_date?: string;
  }): Promise<LabAssignment> {
    const fallback: LabAssignment = {
      id: `asg-${Date.now()}`,
      courseId: assignment.course_id,
      title: assignment.title,
      description: assignment.description,
      experimentType: assignment.experiment_type as any,
      maxPoints: assignment.max_points,
      rubricJson: assignment.rubric_json,
      dueDate: assignment.due_date,
      createdAt: new Date().toISOString()
    };
    const res = await apiClient.post<typeof assignment, any>(
      '/education/teacher/assignments',
      assignment,
      fallback
    );
    return mapAssignment(res.data);
  },

  async getTeacherSubmissions(assignmentId?: string): Promise<LabSubmission[]> {
    const endpoint = assignmentId
      ? `/education/teacher/assignments/${encodeURIComponent(assignmentId)}/submissions`
      : '/education/teacher/submissions';
    const res = await apiClient.get<any[]>(endpoint, FALLBACK_SUBMISSIONS);
    return (res.data || []).map(mapSubmission);
  },

  async getTeacherStudents(courseId?: string): Promise<TeacherStudentRosterItem[]> {
    const endpoint = courseId
      ? `/education/teacher/students?course_id=${encodeURIComponent(courseId)}`
      : '/education/teacher/students';
    const fallbackRaw = [
      {
        student_id: 'usr-elena-rostova',
        student_name: 'Elena Rostova',
        email: 'erostova@university.edu',
        course_id: 'crs-chem-101',
        course_code: 'CHEM-101',
        course_title: 'General Chemistry & Thermochemistry Lab',
        progress_percent: 88.0,
        grade_letter: 'A-',
        average_quiz_score: 91.5,
        submissions_count: 2,
        status: 'enrolled',
        intervention_needed: false,
      },
    ];
    const res = await apiClient.get<any[]>(endpoint, fallbackRaw);
    return (res.data || []).map((r) => ({
      studentId: r.student_id ?? r.studentId ?? '',
      studentName: r.student_name ?? r.studentName ?? 'Learner',
      email: r.email ?? '',
      courseId: r.course_id ?? r.courseId ?? '',
      courseCode: r.course_code ?? r.courseCode ?? '',
      courseTitle: r.course_title ?? r.courseTitle ?? '',
      progressPercent: r.progress_percent ?? r.progressPercent ?? 0,
      gradeLetter: r.grade_letter ?? r.gradeLetter ?? null,
      averageQuizScore: r.average_quiz_score ?? r.averageQuizScore ?? null,
      submissionsCount: r.submissions_count ?? r.submissionsCount ?? 0,
      status: r.status ?? 'enrolled',
      interventionNeeded: Boolean(r.intervention_needed ?? r.interventionNeeded),
    }));
  },

  async getTeacherAnalytics(): Promise<TeacherAnalyticsOverview> {
    const fallbackRaw = {
      total_courses: 1,
      total_enrolled_students: 1,
      total_submissions: 0,
      graded_submissions: 0,
      mean_submission_score: null,
      mean_quiz_score: null,
      quiz_pass_rate: null,
      courses: [],
      domain_breakdown: [],
    };
    const res = await apiClient.get<any>('/education/teacher/analytics', fallbackRaw);
    const d = res.data || fallbackRaw;
    return {
      totalCourses: d.total_courses ?? 0,
      totalEnrolledStudents: d.total_enrolled_students ?? 0,
      totalSubmissions: d.total_submissions ?? 0,
      gradedSubmissions: d.graded_submissions ?? 0,
      meanSubmissionScore: d.mean_submission_score ?? null,
      meanQuizScore: d.mean_quiz_score ?? null,
      quizPassRate: d.quiz_pass_rate ?? null,
      courses: (d.courses || []).map((c: any) => ({
        courseId: c.course_id,
        courseCode: c.course_code,
        title: c.title,
        enrolledCount: c.enrolled_count,
        submissionsCount: c.submissions_count,
        gradedCount: c.graded_count,
        meanScorePercent: c.mean_score_percent,
      })),
      domainBreakdown: (d.domain_breakdown || []).map((b: any) => ({
        domain: b.domain,
        attemptsCount: b.attempts_count,
        meanScorePercent: b.mean_score_percent,
        passRatePercent: b.pass_rate_percent,
      })),
    };
  },

  buildGradebookCsv(roster: TeacherStudentRosterItem[]): string {
    const sanitize = (v: unknown) => {
      const s = v === null || v === undefined ? '' : String(v);
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = [
      'Student Name',
      'Email',
      'Course Code',
      'Course Title',
      'Progress (%)',
      'Average Quiz Score (%)',
      'Lab Submissions',
      'Grade Letter',
      'Intervention Alert',
    ].join(',');
    const rows = roster.map((r) =>
      [
        sanitize(r.studentName),
        sanitize(r.email),
        sanitize(r.courseCode),
        sanitize(r.courseTitle),
        r.progressPercent.toFixed(1),
        r.averageQuizScore !== null && r.averageQuizScore !== undefined ? r.averageQuizScore.toFixed(1) : 'N/A',
        String(r.submissionsCount),
        sanitize(r.gradeLetter || 'In Progress'),
        r.interventionNeeded ? 'YES' : 'NO',
      ].join(',')
    );
    return [header, ...rows].join('\n');
  },

  async downloadTeacherGradebookCsv(courseId?: string, rosterFallback: TeacherStudentRosterItem[] = []): Promise<string> {
    const endpoint = courseId
      ? `${API_BASE_URL}/education/teacher/gradebook/export?course_id=${encodeURIComponent(courseId)}`
      : `${API_BASE_URL}/education/teacher/gradebook/export`;
    const token = tokenStorage.get();
    try {
      const response = await fetch(endpoint, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        return await response.text();
      }
    } catch {
      // Fallback to local CSV serializer from currently loaded roster
    }
    return this.buildGradebookCsv(rosterFallback);
  },

  async gradeSubmission(
    submissionId: string,
    score: number,
    feedback?: string,
    status: 'graded' | 'revision_requested' = 'graded'
  ): Promise<LabSubmission> {
    const fallback: LabSubmission = {
      ...FALLBACK_SUBMISSIONS[0],
      id: submissionId,
      score,
      teacherFeedback: feedback,
      status,
      gradedAt: new Date().toISOString()
    };

    const res = await apiClient.post<
      { score: number; teacher_feedback?: string; status: string },
      any
    >(
      `/education/teacher/submissions/${encodeURIComponent(submissionId)}/grade`,
      {
        score,
        teacher_feedback: feedback,
        status
      },
      fallback
    );
    return mapSubmission(res.data);
  },

  // --- Admin Governance & Telemetry Methods ---
  async getAdminUsers(): Promise<AdminUserRecord[]> {
    const res = await apiClient.get<any[]>('/admin/users', FALLBACK_ADMIN_USERS);
    return (res.data || []).map(mapAdminUser);
  },

  async updateUserRole(
    userId: string,
    role: 'student' | 'teacher' | 'researcher' | 'admin',
    institution?: string,
    department?: string
  ): Promise<AdminUserRecord> {
    const fallback: AdminUserRecord = {
      ...FALLBACK_ADMIN_USERS.find((u) => u.id === userId) || FALLBACK_ADMIN_USERS[0],
      role,
      institution,
      department
    };

    const res = await apiClient.patch<
      { role: string; institution?: string; department?: string },
      any
    >(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      { role, institution, department },
      fallback
    );
    return mapAdminUser(res.data);
  },

  async updateUserStatus(userId: string, isActive: boolean): Promise<AdminUserRecord> {
    const fallback: AdminUserRecord = {
      ...FALLBACK_ADMIN_USERS.find((u) => u.id === userId) || FALLBACK_ADMIN_USERS[0],
      isActive
    };

    const res = await apiClient.patch<{ is_active: boolean }, any>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { is_active: isActive },
      fallback
    );
    return mapAdminUser(res.data);
  },

  async getAuditLogs(limit = 50, action?: string): Promise<AuditLogRecord[]> {
    const query = new URLSearchParams({ limit: String(limit) });
    if (action && action !== 'all') {
      query.set('action', action);
    }
    const res = await apiClient.get<any[]>(
      `/admin/audit-logs?${query.toString()}`,
      FALLBACK_AUDIT_LOGS
    );
    return (res.data || []).map(mapAuditLog);
  },

  async getAdminAnalytics(): Promise<AdminEnterpriseAnalytics> {
    const fallbackRaw = {
      total_users: FALLBACK_ADMIN_USERS.length,
      active_users: FALLBACK_ADMIN_USERS.filter((u) => u.isActive).length,
      suspended_users: FALLBACK_ADMIN_USERS.filter((u) => !u.isActive).length,
      total_courses: 3,
      total_assignments: FALLBACK_ASSIGNMENTS.length,
      total_submissions: FALLBACK_SUBMISSIONS.length,
      total_experiments_run: 0,
      total_quiz_attempts: 0,
      mean_quiz_score_percent: null,
      total_audit_events: FALLBACK_AUDIT_LOGS.length,
      role_breakdown: [
        { role: 'admin', count: 1 },
        { role: 'student', count: 2 },
        { role: 'teacher', count: 1 },
      ],
    };
    const res = await apiClient.get<any>('/admin/analytics', fallbackRaw);
    const d = res.data || fallbackRaw;
    return {
      totalUsers: d.total_users ?? 0,
      activeUsers: d.active_users ?? 0,
      suspendedUsers: d.suspended_users ?? 0,
      totalCourses: d.total_courses ?? 0,
      totalAssignments: d.total_assignments ?? 0,
      totalSubmissions: d.total_submissions ?? 0,
      totalExperimentsRun: d.total_experiments_run ?? 0,
      totalQuizAttempts: d.total_quiz_attempts ?? 0,
      meanQuizScorePercent: d.mean_quiz_score_percent ?? null,
      totalAuditEvents: d.total_audit_events ?? 0,
      roleBreakdown: (d.role_breakdown || []).map((r: any) => ({
        role: r.role,
        count: r.count,
      })),
    };
  },

  buildAuditLogsCsv(logs: AuditLogRecord[]): string {
    const sanitize = (v: unknown) => {
      const s = v === null || v === undefined ? '' : String(v);
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = ['Timestamp', 'Action', 'Actor', 'Target Type', 'Target ID', 'Details', 'IP Address'].join(',');
    const rows = logs.map((l) =>
      [
        sanitize(l.createdAt),
        sanitize(l.action),
        sanitize(l.actorName || l.actorId),
        sanitize(l.targetType),
        sanitize(l.targetId),
        sanitize(l.detailsJson || ''),
        sanitize(l.ipAddress || ''),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  },

  async getCampusStats(): Promise<CampusTelemetry> {
    const res = await apiClient.get<any>('/admin/campus-stats', FALLBACK_CAMPUS_STATS);
    return mapCampusStats(res.data);
  }
};

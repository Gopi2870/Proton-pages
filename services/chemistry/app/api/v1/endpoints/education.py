"""
Education Platform Endpoints for Student and Educator Workflows.
"""
import csv
import io
import json
import uuid
from collections import defaultdict
from datetime import datetime, timezone
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from services.chemistry.app.db.session import get_db
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.models.assessment import QuizAttempt
from services.chemistry.app.db.models.education import (
    Course,
    CourseEnrollment,
    Assignment,
    AssignmentSubmission,
    AuditLog,
)
from services.chemistry.app.core.dependencies import (
    DEFAULT_GUEST_ID,
    get_current_user_or_guest,
    require_role,
)
from services.chemistry.app.schemas.education import (
    CourseCreate,
    CourseResponse,
    EnrollmentResponse,
    AssignmentCreate,
    AssignmentResponse,
    SubmissionCreate,
    SubmissionGradeRequest,
    SubmissionResponse,
    TeacherAnalyticsOverview,
    TeacherCourseAnalyticsItem,
    TeacherDomainBreakdownItem,
    TeacherStudentRosterItem,
)

router = APIRouter(prefix="/education", tags=["Education Platform"])


def _ensure_default_curriculum(db: Session, student: User):
    """Seed sample courses and enrollments if database table is empty."""
    course_count = db.query(Course).count()
    if course_count == 0:
        c1 = Course(
            id="course-101",
            code="CHEM-101",
            title="General Chemistry & Thermochemistry Lab",
            description="Introduction to stoichiometry, aqueous equilibrium, and solution calorimetry.",
            instructor_id=student.id,
            term="Fall 2026",
        )
        c2 = Course(
            id="course-201",
            code="CHEM-201",
            title="Analytical Chemistry & Volumetric Titrations",
            description="Quantitative analysis, glass electrodes, potentiometric titrations, and error analysis.",
            instructor_id=student.id,
            term="Fall 2026",
        )
        c3 = Course(
            id="course-301",
            code="CHEM-301",
            title="Organic Reaction Mechanisms & Stereochemistry",
            description="3D molecular conformations, nucleophilic substitutions, and reaction energy diagrams.",
            instructor_id=student.id,
            term="Fall 2026",
        )
        db.add_all([c1, c2, c3])
        db.commit()

        # Seed assignments
        a1 = Assignment(
            id="asgn-101",
            course_id=c1.id,
            title="Lab #1: Coffee-Cup Dissolution Enthalpy (NH4NO3 vs CaCl2)",
            description="Measure temperature shifts, determine molar ΔH, and compare against NIST theoretical values.",
            experiment_type="calorimetry",
            max_points=100.0,
            rubric_json=json.dumps({"accuracy_weight": 0.5, "uncertainty_analysis": 0.3, "notes_completeness": 0.2}),
        )
        a2 = Assignment(
            id="asgn-201",
            course_id=c2.id,
            title="Lab #2: Strong-Weak Acid Titration Curve & pKa Determination",
            description="Titrate 0.1 M acetic acid with 0.1 M NaOH using phenolphthalein. Identify equivalence volume and half-equivalence pKa.",
            experiment_type="titration",
            max_points=100.0,
            rubric_json=json.dumps({"equivalence_precision": 0.4, "derivative_analysis": 0.4, "observations": 0.2}),
        )
        db.add_all([a1, a2])
        db.commit()

    # Ensure enrollment for current student
    user_enrollments = db.query(CourseEnrollment).filter(CourseEnrollment.student_id == student.id).count()
    if user_enrollments == 0:
        courses = db.query(Course).all()
        for idx, crs in enumerate(courses):
            enr = CourseEnrollment(
                id=str(uuid.uuid4()),
                course_id=crs.id,
                student_id=student.id,
                status="active",
                progress_percent=72.0 if idx == 0 else 45.0 if idx == 1 else 20.0,
                grade_letter="A" if idx == 0 else "B+",
            )
            db.add(enr)
        db.commit()


# ============================================================================
# Student Endpoints
# ============================================================================
@router.get("/student/courses", response_model=List[EnrollmentResponse])
def get_student_courses(
    current_user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db)
):
    """Retrieve all courses enrolled by the active student with academic progress."""
    _ensure_default_curriculum(db, current_user)
    enrollments = (
        db.query(CourseEnrollment)
        .filter(CourseEnrollment.student_id == current_user.id)
        .all()
    )
    result = []
    for e in enrollments:
        result.append(
            EnrollmentResponse(
                id=e.id,
                course_id=e.course_id,
                course_code=e.course.code,
                course_title=e.course.title,
                student_id=e.student_id,
                student_name=current_user.full_name,
                status=e.status,
                progress_percent=e.progress_percent,
                grade_letter=e.grade_letter,
                enrolled_at=e.enrolled_at.isoformat(),
            )
        )
    return result


@router.get("/student/assignments", response_model=List[AssignmentResponse])
def get_student_assignments(
    course_id: Optional[str] = Query(None, description="Optional course filter"),
    current_user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db)
):
    """Retrieve assignments for all courses currently enrolled by the student."""
    _ensure_default_curriculum(db, current_user)
    student_course_ids = [
        e.course_id for e in db.query(CourseEnrollment).filter(CourseEnrollment.student_id == current_user.id).all()
    ]
    if course_id:
        student_course_ids = [cid for cid in student_course_ids if cid == course_id]

    if not student_course_ids:
        return []

    assignments = (
        db.query(Assignment)
        .filter(Assignment.course_id.in_(student_course_ids))
        .all()
    )
    return [
        AssignmentResponse(
            id=a.id,
            course_id=a.course_id,
            course_code=a.course.code,
            course_title=a.course.title,
            title=a.title,
            description=a.description,
            experiment_type=a.experiment_type,
            max_points=a.max_points,
            rubric_json=a.rubric_json,
            due_date=a.due_date.isoformat() if a.due_date else None,
            submission_count=len(a.submissions),
            created_at=a.created_at.isoformat(),
        )
        for a in assignments
    ]


@router.post("/student/assignments/{assignment_id}/submit", response_model=SubmissionResponse)
def submit_assignment(
    assignment_id: str,
    payload: SubmissionCreate,
    current_user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db)
):
    """Submit virtual laboratory experiment results for instructor grading."""
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found.")

    submission = AssignmentSubmission(
        id=str(uuid.uuid4()),
        assignment_id=assignment.id,
        student_id=current_user.id,
        experiment_record_id=payload.experiment_record_id,
        submission_data_json=payload.submission_data_json,
        status="submitted",
        submitted_at=datetime.now(timezone.utc),
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    return SubmissionResponse(
        id=submission.id,
        assignment_id=submission.assignment_id,
        assignment_title=assignment.title,
        student_id=submission.student_id,
        student_name=current_user.full_name,
        experiment_record_id=submission.experiment_record_id,
        submission_data_json=submission.submission_data_json,
        status=submission.status,
        score=submission.score,
        max_points=assignment.max_points,
        teacher_feedback=submission.teacher_feedback,
        submitted_at=submission.submitted_at.isoformat(),
        graded_at=submission.graded_at.isoformat() if submission.graded_at else None,
    )


def _verify_course_instructor_access(course: Course, user: User) -> None:
    """Ensure the authenticated user is the course instructor, an admin, or accessing a seeded demo course as faculty."""
    if user.role == "admin":
        return
    if course.instructor_id == user.id:
        return
    if course.instructor_id == DEFAULT_GUEST_ID and user.role in ("teacher", "instructor"):
        return
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access forbidden: Only the course instructor or an administrator may manage this course.",
    )


def _serialize_submission(s: AssignmentSubmission, assignment: Assignment) -> SubmissionResponse:
    return SubmissionResponse(
        id=s.id,
        assignment_id=s.assignment_id,
        assignment_title=assignment.title,
        student_id=s.student_id,
        student_name=s.student.full_name if s.student else "Student",
        experiment_record_id=s.experiment_record_id,
        submission_data_json=s.submission_data_json,
        status=s.status,
        score=s.score,
        max_points=assignment.max_points,
        teacher_feedback=s.teacher_feedback,
        submitted_at=s.submitted_at.isoformat(),
        graded_at=s.graded_at.isoformat() if s.graded_at else None,
    )


# ============================================================================
# Educator / Teacher Endpoints
# ============================================================================
@router.get("/teacher/courses", response_model=List[CourseResponse])
def get_teacher_courses(
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db)
):
    """List courses managed by the educator (or all courses for admin)."""
    query = db.query(Course)
    if current_user.role != "admin":
        query = query.filter(Course.instructor_id.in_([current_user.id, DEFAULT_GUEST_ID]))
    courses = query.all()
    return [
        CourseResponse(
            id=c.id,
            code=c.code,
            title=c.title,
            description=c.description,
            instructor_id=c.instructor_id,
            instructor_name=c.instructor.full_name if c.instructor else current_user.full_name,
            term=c.term,
            student_count=len(c.enrollments),
            assignment_count=len(c.assignments),
            created_at=c.created_at.isoformat(),
        )
        for c in courses
    ]


@router.post("/teacher/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CourseCreate,
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db)
):
    """Create a new course cohort."""
    existing = db.query(Course).filter(Course.code == payload.code.upper().strip()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Course code '{payload.code}' already exists.")

    course = Course(
        id=str(uuid.uuid4()),
        code=payload.code.upper().strip(),
        title=payload.title,
        description=payload.description,
        instructor_id=current_user.id,
        term=payload.term,
    )
    db.add(course)
    db.commit()
    db.refresh(course)

    return CourseResponse(
        id=course.id,
        code=course.code,
        title=course.title,
        description=course.description,
        instructor_id=course.instructor_id,
        instructor_name=current_user.full_name,
        term=course.term,
        student_count=0,
        assignment_count=0,
        created_at=course.created_at.isoformat(),
    )


@router.post("/teacher/assignments", response_model=AssignmentResponse, status_code=status.HTTP_201_CREATED)
def create_assignment(
    payload: AssignmentCreate,
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db)
):
    """Author a new virtual laboratory assignment with grading rubric."""
    course = db.query(Course).filter(Course.id == payload.course_id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target course not found.")
    _verify_course_instructor_access(course, current_user)

    assignment = Assignment(
        id=str(uuid.uuid4()),
        course_id=course.id,
        title=payload.title,
        description=payload.description,
        experiment_type=payload.experiment_type,
        max_points=payload.max_points,
        rubric_json=payload.rubric_json,
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return AssignmentResponse(
        id=assignment.id,
        course_id=assignment.course_id,
        course_code=course.code,
        course_title=course.title,
        title=assignment.title,
        description=assignment.description,
        experiment_type=assignment.experiment_type,
        max_points=assignment.max_points,
        rubric_json=assignment.rubric_json,
        submission_count=0,
        created_at=assignment.created_at.isoformat(),
    )


@router.get("/teacher/submissions", response_model=List[SubmissionResponse])
def get_teacher_submissions(
    assignment_id: Optional[str] = Query(None, description="Optional assignment ID filter"),
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db),
):
    """Retrieve student submissions across courses taught by the authenticated educator."""
    if assignment_id:
        assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
        if not assignment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found.")
        _verify_course_instructor_access(assignment.course, current_user)
        submissions = db.query(AssignmentSubmission).filter(AssignmentSubmission.assignment_id == assignment_id).all()
        return [_serialize_submission(s, assignment) for s in submissions]

    course_query = db.query(Course)
    if current_user.role != "admin":
        course_query = course_query.filter(Course.instructor_id.in_([current_user.id, DEFAULT_GUEST_ID]))
    allowed_course_ids = [c.id for c in course_query.all()]
    if not allowed_course_ids:
        return []

    submissions = (
        db.query(AssignmentSubmission)
        .join(Assignment, AssignmentSubmission.assignment_id == Assignment.id)
        .filter(Assignment.course_id.in_(allowed_course_ids))
        .order_by(AssignmentSubmission.submitted_at.desc())
        .all()
    )
    return [_serialize_submission(s, s.assignment) for s in submissions]


@router.get("/teacher/assignments/{assignment_id}/submissions", response_model=List[SubmissionResponse])
def get_assignment_submissions(
    assignment_id: str,
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db)
):
    """Retrieve all student submissions for a given assignment."""
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found.")
    _verify_course_instructor_access(assignment.course, current_user)

    submissions = db.query(AssignmentSubmission).filter(AssignmentSubmission.assignment_id == assignment_id).all()
    return [_serialize_submission(s, assignment) for s in submissions]


@router.post("/teacher/submissions/{submission_id}/grade", response_model=SubmissionResponse)
def grade_submission(
    submission_id: str,
    payload: SubmissionGradeRequest,
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db)
):
    """Grade a student submission with score, feedback, and audit log."""
    submission = db.query(AssignmentSubmission).filter(AssignmentSubmission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Submission not found.")
    _verify_course_instructor_access(submission.assignment.course, current_user)

    if payload.score > submission.assignment.max_points:
        status_422 = getattr(status, "HTTP_422_UNPROCESSABLE_CONTENT", 422)
        raise HTTPException(
            status_code=status_422,
            detail=f"Score ({payload.score}) cannot exceed assignment max_points ({submission.assignment.max_points}).",
        )

    submission.score = payload.score
    submission.teacher_feedback = payload.teacher_feedback
    submission.status = payload.status
    submission.graded_at = datetime.now(timezone.utc)

    # Write audit log
    audit = AuditLog(
        actor_id=current_user.id,
        action="submission_graded",
        target_type="submission",
        target_id=submission.id,
        details_json=json.dumps({"score": payload.score, "student_id": submission.student_id}),
    )
    db.add(audit)
    db.commit()
    db.refresh(submission)

    return _serialize_submission(submission, submission.assignment)


def _managed_courses_for_educator(db: Session, current_user: User, course_id: Optional[str] = None) -> List[Course]:
    query = db.query(Course)
    if current_user.role != "admin":
        query = query.filter(Course.instructor_id.in_([current_user.id, DEFAULT_GUEST_ID]))
    if course_id:
        query = query.filter(Course.id == course_id)
    return query.all()


def _sanitize_csv_cell(value: object) -> str:
    """Prevent CSV formula injection in spreadsheet tools by escaping leading formula triggers."""
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return f"'{text}"
    return text


@router.get("/teacher/students", response_model=List[TeacherStudentRosterItem])
def get_teacher_students(
    course_id: Optional[str] = Query(None, description="Filter roster by specific course ID"),
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db),
):
    """Retrieve enrolled students across courses managed by the educator with live quiz and lab aggregates."""
    courses = _managed_courses_for_educator(db, current_user, course_id=course_id)
    if not courses:
        return []

    course_ids = [c.id for c in courses]
    enrollments = (
        db.query(CourseEnrollment)
        .filter(CourseEnrollment.course_id.in_(course_ids))
        .all()
    )
    if not enrollments:
        return []

    student_ids = list({e.student_id for e in enrollments})
    quiz_scores_by_student: Dict[str, List[float]] = defaultdict(list)
    for attempt in db.query(QuizAttempt).filter(QuizAttempt.user_id.in_(student_ids)).all():
        quiz_scores_by_student[attempt.user_id].append(attempt.score_percent)

    sub_counts_by_pair: Dict[tuple[str, str], int] = defaultdict(int)
    subs = (
        db.query(AssignmentSubmission, Assignment.course_id)
        .join(Assignment, AssignmentSubmission.assignment_id == Assignment.id)
        .filter(Assignment.course_id.in_(course_ids))
        .all()
    )
    for sub, cid in subs:
        sub_counts_by_pair[(sub.student_id, cid)] += 1

    roster: List[TeacherStudentRosterItem] = []
    for e in enrollments:
        q_scores = quiz_scores_by_student.get(e.student_id, [])
        avg_quiz = round(sum(q_scores) / len(q_scores), 1) if q_scores else None
        needs_help = (avg_quiz is not None and avg_quiz < 75.0) or (e.progress_percent < 70.0)
        roster.append(
            TeacherStudentRosterItem(
                student_id=e.student_id,
                student_name=e.student.full_name if e.student else "Learner",
                email=e.student.email if e.student else "",
                course_id=e.course_id,
                course_code=e.course.code,
                course_title=e.course.title,
                progress_percent=e.progress_percent,
                grade_letter=e.grade_letter,
                average_quiz_score=avg_quiz,
                submissions_count=sub_counts_by_pair.get((e.student_id, e.course_id), 0),
                status=e.status,
                intervention_needed=needs_help,
            )
        )
    return roster


@router.get("/teacher/analytics", response_model=TeacherAnalyticsOverview)
def get_teacher_analytics(
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db),
):
    """Compute real cohort analytics across taught courses, lab submissions, and ACS chemistry quizzes."""
    courses = _managed_courses_for_educator(db, current_user)
    course_ids = [c.id for c in courses]

    if not course_ids:
        return TeacherAnalyticsOverview(
            total_courses=0,
            total_enrolled_students=0,
            total_submissions=0,
            graded_submissions=0,
            mean_submission_score=None,
            mean_quiz_score=None,
            quiz_pass_rate=None,
            courses=[],
            domain_breakdown=[],
        )

    enrollments = db.query(CourseEnrollment).filter(CourseEnrollment.course_id.in_(course_ids)).all()
    enrolled_student_ids = {e.student_id for e in enrollments}

    course_items: List[TeacherCourseAnalyticsItem] = []
    all_submission_percents: List[float] = []
    total_subs = 0
    total_graded = 0

    for c in courses:
        c_subs = (
            db.query(AssignmentSubmission, Assignment)
            .join(Assignment, AssignmentSubmission.assignment_id == Assignment.id)
            .filter(Assignment.course_id == c.id)
            .all()
        )
        graded_percents = [
            round((s.score / a.max_points) * 100.0, 1)
            for s, a in c_subs
            if s.score is not None and a.max_points > 0
        ]
        total_subs += len(c_subs)
        total_graded += len(graded_percents)
        all_submission_percents.extend(graded_percents)
        course_items.append(
            TeacherCourseAnalyticsItem(
                course_id=c.id,
                course_code=c.code,
                title=c.title,
                enrolled_count=len(c.enrollments),
                submissions_count=len(c_subs),
                graded_count=len(graded_percents),
                mean_score_percent=round(sum(graded_percents) / len(graded_percents), 1) if graded_percents else None,
            )
        )

    quiz_attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id.in_(enrolled_student_ids))
        .all()
        if enrolled_student_ids
        else []
    )
    domain_scores: Dict[str, List[float]] = defaultdict(list)
    all_quiz_scores: List[float] = []
    for attempt in quiz_attempts:
        domain_scores[attempt.domain].append(attempt.score_percent)
        all_quiz_scores.append(attempt.score_percent)

    domain_rows = [
        TeacherDomainBreakdownItem(
            domain=domain,
            attempts_count=len(scores),
            mean_score_percent=round(sum(scores) / len(scores), 1),
            pass_rate_percent=round((sum(1 for sc in scores if sc >= 70.0) / len(scores)) * 100.0, 1),
        )
        for domain, scores in sorted(domain_scores.items())
    ]

    mean_sub = round(sum(all_submission_percents) / len(all_submission_percents), 1) if all_submission_percents else None
    mean_quiz = round(sum(all_quiz_scores) / len(all_quiz_scores), 1) if all_quiz_scores else None
    pass_rate = round((sum(1 for sc in all_quiz_scores if sc >= 70.0) / len(all_quiz_scores)) * 100.0, 1) if all_quiz_scores else None

    return TeacherAnalyticsOverview(
        total_courses=len(courses),
        total_enrolled_students=len(enrolled_student_ids),
        total_submissions=total_subs,
        graded_submissions=total_graded,
        mean_submission_score=mean_sub,
        mean_quiz_score=mean_quiz,
        quiz_pass_rate=pass_rate,
        courses=course_items,
        domain_breakdown=domain_rows,
    )


@router.get("/teacher/gradebook/export")
def export_teacher_gradebook_csv(
    course_id: Optional[str] = Query(None, description="Filter CSV export by course ID"),
    current_user: User = Depends(require_role("teacher", "instructor")),
    db: Session = Depends(get_db),
):
    """Export cohort roster and live performance telemetry as an RFC-4180 CSV file."""
    roster = get_teacher_students(course_id=course_id, current_user=current_user, db=db)

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "Student Name",
        "Email",
        "Course Code",
        "Course Title",
        "Progress (%)",
        "Average Quiz Score (%)",
        "Lab Submissions",
        "Grade Letter",
        "Intervention Alert",
    ])
    for item in roster:
        writer.writerow([
            _sanitize_csv_cell(item.student_name),
            _sanitize_csv_cell(item.email),
            _sanitize_csv_cell(item.course_code),
            _sanitize_csv_cell(item.course_title),
            f"{item.progress_percent:.1f}",
            f"{item.average_quiz_score:.1f}" if item.average_quiz_score is not None else "N/A",
            item.submissions_count,
            _sanitize_csv_cell(item.grade_letter or "In Progress"),
            "YES" if item.intervention_needed else "NO",
        ])

    return Response(
        content=buf.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="proton_pages_gradebook.csv"'},
    )

import type {
  CourseCertificateResult,
  CourseLesson,
  CourseQuizAttempt,
  CourseQuiz,
  CourseQuizLoadResult,
  CourseQuizReview,
  CourseQuizSubmitResult,
  CourseStage,
  CourseStageContentExam,
  CourseStageContentItem,
} from "@/src/features/products/data/courseStages";
import type {
  CourseCertificateApiResponse,
  CourseQuizAttemptApi,
  CourseQuizApiPayload,
  CourseQuizApiResponse,
  CourseQuizSnapshotPayload,
  CourseQuizSubmitApiResponse,
  CourseStageLessonApi,
  CourseStageExamApi,
  CourseStageContentExamApi,
  CourseStagesApiResponse,
} from "@/src/features/products/types/courseStagesApi";

function mapLesson(lesson: CourseStageLessonApi, index: number): CourseLesson {
  return {
    id: lesson.id,
    number: index + 1,
    title: lesson.title,
    subtitle: lesson.subtitle ?? "",
    type: lesson.type ?? "file",
    typeLabel: lesson.type_label ?? "محتوى",
    description: lesson.description ?? null,
    isLocked: lesson.is_locked,
    lockedMessage: lesson.locked_message ?? null,
    hasQuiz: lesson.has_quiz === true,
    isPassed: Boolean(
      lesson.is_passed ??
      (lesson as { quiz_passed?: boolean }).quiz_passed ??
      (lesson as { is_quiz_passed?: boolean }).is_quiz_passed,
    ),
    isCompleted: lesson.is_completed === true,
    completedAt: lesson.completed_at ?? null,
    fileUrl: lesson.file ?? null,
  };
}

function mapContentExam(exam: CourseStageContentExamApi): CourseStageContentExam {
  return {
    id: exam.id,
    title: exam.title,
    isLocked: exam.is_locked,
    isPassed: exam.is_passed,
    needsReview: exam.needs_review === true,
    status: exam.status ?? null,
    statusLabel: exam.status_label ?? null,
  };
}

function quizText(value: string | null | undefined, fallback = ""): string {
  return value?.trim() || fallback;
}

function mapQuizSnapshotQuestion(
  item: CourseQuizSnapshotPayload["snapshot"][number],
  index: number,
): CourseQuiz["questions"][number] {
  return {
    id: item.question_id,
    text: quizText(item.question_text, `السؤال ${index + 1}`),
    image: item.image ?? item.question_image ?? null,
    category: item.category ?? "assessment",
    type: item.type ?? "choice",
    typeLabel: item.type ?? "choice",
    requiresStudentUpload: ["image", "audio", "video", "file"].includes(item.type ?? ""),
    studentHint: null,
    upload: null,
    submittedText: item.text_answer ?? null,
    submittedFile: item.file ?? null,
    needsReview: item.needs_review === true,
    adminComment: item.admin_comment ?? null,
    answers: (item.answers ?? []).map((answer) => ({
      id: answer.id,
      text: quizText(answer.answer_text),
      image: answer.image ?? null,
      isCorrect: answer.is_correct,
      isSelected: answer.is_selected === true,
    })),
  };
}

export function mapCourseStagesResponse(
  payload: CourseStagesApiResponse,
): CourseStage[] {
  return (payload.data ?? []).map((stage, stageIndex) => {
    const stageExam: CourseStageExamApi | null =
      stage.stage_exam ?? stage.stage_exams?.[0] ?? stage.exam ?? null;

    const lessons = (stage.lessons ?? []).map(mapLesson);
    const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
    const contentExamSources = stage.items
      ? stage.items.filter((item) => item.kind === "exam")
      : stage.exams ?? [];
    const contentExams = contentExamSources.map(mapContentExam);
    const contentExamById = new Map(contentExams.map((exam) => [exam.id, exam]));
    const contentItems: CourseStageContentItem[] = [];
    if (stage.items) {
      for (const item of stage.items) {
        if (item.kind === "lesson") {
          const lesson = lessonById.get(item.id);
          if (lesson) contentItems.push({ kind: "lesson", lesson });
        } else if (item.kind === "exam") {
          const exam = contentExamById.get(item.id) ?? mapContentExam(item);
          contentItems.push({ kind: "exam", exam });
        }
      }
    } else {
      contentItems.push(...lessons.map((lesson) => ({ kind: "lesson" as const, lesson })));
      contentItems.push(...contentExams.map((exam) => ({ kind: "exam" as const, exam })));
    }

    return {
      id: stage.id,
      number: stage.stage_number ?? stageIndex + 1,
      title: stage.title,
      isActive: stage.is_active === true,
      isFinalStage: stage.is_final_stage === true,
      status: stage.status ?? "locked",
      statusLabel: stage.status_label ?? "مغلقة",
      progressPercentage: Math.max(0, Math.min(100, stage.progress_percentage ?? 0)),
      completedItems: stage.completed_items ?? 0,
      totalItems: stage.total_items ?? 0,
      completedLessons: stage.completed_lessons ?? 0,
      totalLessons: stage.total_lessons ?? stage.lessons?.length ?? 0,
      lessons,
      contentItems: contentItems.length
        ? contentItems
        : lessons.map((lesson) => ({ kind: "lesson" as const, lesson })),
      contentExams,
      stageExams: (stage.stage_exams ?? (stageExam ? [stageExam] : [])).map(exam => ({
        id: exam.id,
        title: exam.title,
        categories: exam.category ? [exam.category] : exam.categories ?? [],
        isLocked: exam.is_locked,
        isPassed: exam.is_passed,
        needsReview: exam.needs_review === true,
        status: exam.status ?? null,
        statusLabel: exam.status_label ?? null,
        feedback: exam.feedback ?? null,
      })),
      exam: stageExam
        ? {
            id: stageExam.id,
            title: stageExam.title,
            isLocked: stageExam.is_locked,
            isPassed: stageExam.is_passed,
            needsReview: stageExam.needs_review === true,
            status: stageExam.status ?? null,
            statusLabel: stageExam.status_label ?? null,
            feedback: stageExam.feedback ?? null,
          }
        : null,
    };
  });
}

export function mapCourseQuizResponse(
  payload: CourseQuizApiPayload,
): CourseQuiz {
  const questions = payload.questions.map((question, index) => ({
    id: question.id,
    text: quizText(question.question, `السؤال ${index + 1}`),
    image: question.image ?? null,
    category: question.category,
    type: question.type,
    typeLabel: question.type_label ?? question.type,
    requiresStudentUpload: question.requires_student_upload,
    studentHint: question.student_hint ?? null,
    upload: question.upload ? {
      accept: question.upload.accept,
      mimes: question.upload.mimes,
      maxKilobytes: question.upload.max_kilobytes,
    } : null,
    answers: question.answers.map((answer) => ({
      id: answer.id,
      text: quizText(answer.answer),
      image: answer.image ?? null,
      isCorrect: answer.is_correct ?? false,
      isSelected: false,
    })),
  }));

  return {
    id: payload.id ?? 0,
    title: payload.title,
    totalQuestions: questions.length,
    passingPercentage: payload.passing_percentage,
    questions,
    lastAttempt: payload.last_attempt ? mapCourseQuizAttempt(payload.last_attempt) : null,
  };
}

function mapCourseQuizAttempt(payload: CourseQuizAttemptApi): CourseQuizAttempt {
  const status = payload.status === "pending" || payload.status === "accepted" || payload.status === "rejected"
    ? payload.status
    : payload.needs_review
      ? "pending"
      : payload.passed === true
        ? "accepted"
        : payload.passed === false
          ? "rejected"
          : null;

  return {
    id: payload.id,
    status,
    statusLabel: payload.status_label ?? (status === "pending" ? "بانتظار المراجعة" : status === "accepted" ? "مقبولة" : status === "rejected" ? "مرجعة للتعديل" : ""),
    feedback: payload.feedback ?? null,
    createdAt: payload.created_at ?? null,
    reviewedAt: payload.reviewed_at ?? null,
    needsReview: payload.needs_review === true || status === "pending",
    passed: payload.passed === true || status === "accepted",
    questions: (payload.snapshot ?? []).map(mapQuizSnapshotQuestion),
  };
}

export function mapCourseQuizSubmitResponse(
  payload: CourseQuizSubmitApiResponse,
): CourseQuizSubmitResult {
  const data = payload.data;

  return {
    id: data?.id,
    passed: data?.passed ?? false,
    score: data?.score ?? 0,
    correctAnswers: data?.correct_answers ?? 0,
    wrongAnswers:
      data?.wrong_answers ??
      Math.max(0, (data?.total_questions ?? 0) - (data?.correct_answers ?? 0)),
    totalQuestions: data?.total_questions ?? 0,
    passingPercentage: data?.passing_percentage ?? 0,
    message: payload.message ?? "",
    stagePassed: data?.stage_passed,
    certificateUrl: data?.certificate_url ?? null,
    attempt: data ? mapCourseQuizAttempt(data) : null,
    submittedQuestions: (data?.snapshot ?? []).map(mapQuizSnapshotQuestion),
  };
}

function isQuizSnapshotPayload(
  data: CourseQuizApiPayload | CourseQuizSnapshotPayload,
): data is CourseQuizSnapshotPayload {
  return Array.isArray((data as CourseQuizSnapshotPayload).snapshot);
}

export function mapCourseQuizSnapshotResponse(
  message: string,
  payload: CourseQuizSnapshotPayload,
): CourseQuizReview {
  const snapshot = payload.snapshot ?? [];
  const questions = snapshot.map(mapQuizSnapshotQuestion);

  const selections: Record<number, number> = {};
  for (const item of snapshot) {
    const selectedAnswerId =
      item.user_answer_id ??
      item.answers?.find((answer) => answer.is_selected)?.id;

    if (selectedAnswerId != null) {
      selections[item.question_id] = selectedAnswerId;
    }
  }

  const correctAnswers = snapshot.filter((item) => item.is_correct).length;
  const totalQuestions = payload.total_questions ?? snapshot.length;
  const score = payload.score ?? (totalQuestions > 0
    ? Math.round((correctAnswers / totalQuestions) * 100)
    : 0);

  return {
    message,
    title: "مراجعة الاختبار",
    questions,
    selections,
    correctAnswers,
    totalQuestions,
    score,
    passed: payload.passed ?? true,
    passingPercentage: payload.passing_percentage ?? 0,
    attempt: mapCourseQuizAttempt(payload),
  };
}

export function parseCourseQuizApiResponse(
  payload: CourseQuizApiResponse,
): CourseQuizLoadResult | null {
  if (!payload.data) {
    return null;
  }

  if (isQuizSnapshotPayload(payload.data)) {
    if (payload.data.snapshot.length === 0) {
      return null;
    }

    return {
      mode: "review",
      review: mapCourseQuizSnapshotResponse(
        payload.message ?? "",
        payload.data,
      ),
    };
  }

  if (!payload.data.questions?.length) {
    return null;
  }

  return {
    mode: "active",
    quiz: mapCourseQuizResponse(payload.data),
  };
}

export function mapCourseCertificateResponse(
  payload: CourseCertificateApiResponse,
): CourseCertificateResult {
  const certificate = payload.data?.certificate;

  return {
    earned: payload.data?.earned === true,
    message: payload.message ?? "",
    certificate: certificate
      ? {
          courseName: certificate.course_name,
          userName: certificate.user_name,
          certificateNumber: certificate.certificate_number ?? null,
          score: certificate.score ?? null,
          grade: certificate.grade ?? null,
          issuedAt: certificate.issued_at,
          issuedAtHijri: certificate.issued_at_hijri ?? null,
          logo: certificate.logo ?? "",
        }
      : null,
  };
}

export function parseWhatLearn(value: string): string[] | undefined {
  if (!value.trim()) return undefined;

  const paragraphMatches = value.match(/<p[^>]*>[\s\S]*?<\/p>/gi);
  if (paragraphMatches?.length) {
    const points = paragraphMatches
      .map((paragraph) => paragraph.replace(/<[^>]+>/g, "").trim())
      .filter(Boolean);

    if (points.length > 0) return points;
  }

  if (value.includes("<")) {
    const text = value.replace(/<[^>]+>/g, "").trim();
    return text ? [text] : undefined;
  }

  const points = value
    .split("،")
    .map((point) => point.trim())
    .filter(Boolean);

  return points.length > 0 ? points : undefined;
}

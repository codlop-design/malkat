"use client";

import { useCoursePreview } from "./CoursePreview";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  FileText,
  Headphones,
  LockKeyhole,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import BookLoader from "@/src/components/BookLoader";

import { completeStudentCourseLessonClient } from "@/src/features/products/api/completeStudentCourseLessonClient";
import { getCourseLessonDescriptionClient } from "@/src/features/products/api/getCourseLessonDescriptionClient";
import type { StudentCourseLearningData } from "@/src/features/products/api/getStudentCourseLearningData";
import type { CourseLesson, CourseStage } from "@/src/features/products/data/courseStages";
import CourseLessonTextContent from "@/src/features/products/components/detail/CourseLessonTextContent";
import {
  completeFoundationLessonClient,
  getFoundationLessonDescriptionClient,
} from "@/src/features/teacher/api/foundationClient";

type LessonPageMode = "student" | "teacherFoundation";

type Props = StudentCourseLearningData & {
  stageId: number;
  lessonId: number;
  mode?: LessonPageMode;
};

const waveformBars = [
  18, 28, 42, 32, 34, 58, 45, 62, 31, 52, 72, 38, 58, 81, 45, 66,
  50, 33, 61, 78, 46, 57, 30, 43, 67, 38, 52, 27, 44, 60, 34, 49,
];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function lessonIcon(type: string) {
  if (type === "video") return Play;
  if (type === "audio") return Headphones;
  if (type === "text") return BookOpen;
  return FileText;
}

function lessonTypeName(type: string, label: string) {
  if (label && label !== "محتوى") return label;
  if (type === "video") return "فيديو تعليمي";
  if (type === "audio") return "تلاوة صوتية";
  if (type === "text") return "محتوى نصي";
  return "ملف PDF";
}

function lessonHref(
  preview: ReturnType<typeof useCoursePreview>,
  slug: string,
  stage: CourseStage,
  lesson: CourseLesson,
  mode: LessonPageMode = "student",
) {
  if (mode === "teacherFoundation") {
    return `/teacher/foundation/courses/${encodeURIComponent(slug)}/lessons/${lesson.id}`;
  }
  return `/${preview ?? "student"}/courses/${encodeURIComponent(slug)}/stages/${stage.id}/lessons/${lesson.id}`;
}

export default function StudentCourseLessonPage({
  course,
  stages,
  stageId,
  lessonId,
  mode = "student",
}: Props) {
  const preview = useCoursePreview();
  const stage = stages.find((item) => item.id === stageId)!;
  const lesson = stage.lessons.find((item) => item.id === lessonId)!;
  const currentIndex = stage.lessons.findIndex((item) => item.id === lessonId);
  const previousLesson = currentIndex > 0 ? stage.lessons[currentIndex - 1] : null;
  const nextLesson = stage.lessons[currentIndex + 1] ?? null;
  const isTeacherFoundation = mode === "teacherFoundation";
  const courseHref = isTeacherFoundation
    ? `/teacher/foundation/courses/${encodeURIComponent(course.slug)}`
    : `/${preview ?? "student"}/courses/${encodeURIComponent(course.slug)}`;
  const stageHref = isTeacherFoundation
    ? courseHref
    : `${courseHref}/stages/${stage.id}`;
  const currentLessonCompleted = lesson.isCompleted || (lesson.hasQuiz && lesson.isPassed);
  const [isCompleted, setIsCompleted] = useState(currentLessonCompleted);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completionError, setCompletionError] = useState("");
  const [descriptionState, setDescriptionState] = useState<{
    lessonId: number;
    description: string | null;
    loading: boolean;
  }>({ lessonId: 0, description: null, loading: false });

  useEffect(() => {
    if (lesson.type !== "text" || lesson.isLocked) return;

    let cancelled = false;
    setDescriptionState({ lessonId, description: null, loading: true });

    const loader = isTeacherFoundation
      ? getFoundationLessonDescriptionClient(course.slug, lessonId)
      : getCourseLessonDescriptionClient(course.slug, lessonId);

    void loader.then((data) => {
      if (cancelled) return;
      setDescriptionState({
        lessonId,
        description: data?.description ?? null,
        loading: false,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [course.slug, isTeacherFoundation, lesson.id, lesson.isLocked, lesson.type, lessonId]);

  const description =
    descriptionState.lessonId === lessonId ? descriptionState.description : null;
  const descriptionLoading =
    descriptionState.lessonId !== lessonId || descriptionState.loading;

  const handleComplete = async () => {
    if (preview || isCompleted || isCompleting || lesson.isLocked) return;

    setIsCompleting(true);
    setCompletionError("");
    const success = isTeacherFoundation
      ? (await completeFoundationLessonClient(course.slug, lesson.id)).success
      : await completeStudentCourseLessonClient(course.slug, lesson.id);
    setIsCompleting(false);

    if (success) {
      setIsCompleted(true);
    } else {
      setCompletionError("تعذر حفظ إكمال الدرس. حاولي مرة أخرى.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pb-12 pt-5 sm:pt-7" dir="rtl">
      <div className="mx-auto w-full max-w-[1280px] px-4 lg:px-0">
        <nav
          aria-label="مسار التنقل"
          className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-[#69726f] sm:text-xs"
        >
          <Link
            href={
              isTeacherFoundation
                ? "/teacher/qualification?step=2"
                : preview === "teacher"
                  ? "/teacher"
                  : "/profile?tab=programs"
            }
            className="hover:text-[#00655c]"
          >
            {isTeacherFoundation ? "مسار التأسيس" : "برامجي"}
          </Link>
          <span aria-hidden="true">‹</span>
          <Link href={courseHref} className="max-w-[28vw] truncate hover:text-[#00655c]">
            {course.title}
          </Link>
          <span aria-hidden="true">‹</span>
          <Link href={stageHref} className="max-w-[28vw] truncate hover:text-[#00655c]">
            المرحلة {stage.number}: {stage.title}
          </Link>
          <span aria-hidden="true">‹</span>
          <span className="max-w-[28vw] truncate font-semibold text-[#00655c]">{lesson.title}</span>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_414px] lg:items-start">
          <main className="min-w-0 space-y-5">
            {lesson.isLocked ? (
              <LockedLessonCard message={lesson.lockedMessage} returnHref={stageHref} />
            ) : lesson.type === "video" ? (
              <VideoLessonCard lesson={lesson} onComplete={handleComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={stageHref} />
            ) : lesson.type === "audio" ? (
              <AudioLessonCard lesson={lesson} onComplete={handleComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={stageHref} />
            ) : lesson.type === "text" ? (
              <TextLessonCard
                lesson={lesson}
                description={description}
                isLoading={descriptionLoading}
                onComplete={handleComplete}
                isCompleted={isCompleted}
                isCompleting={isCompleting}
                returnHref={stageHref}
              />
            ) : (
              <PdfLessonCard lesson={lesson} onComplete={handleComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={stageHref} />
            )}

            {completionError ? (
              <p role="alert" className="rounded-lg border border-[#f2c9c3] bg-[#fff4f2] px-3 py-2 text-xs text-[#9c382a]">
                {completionError}
              </p>
            ) : null}

            <LessonPagination
              previousHref={previousLesson ? lessonHref(preview, course.slug, stage, previousLesson, mode) : null}
              nextHref={nextLesson ? lessonHref(preview, course.slug, stage, nextLesson, mode) : null}
            />
          </main>

          <LessonSidebar
            stage={stage}
            lessons={stage.lessons}
            activeLessonId={lesson.id}
            courseSlug={course.slug}
            isCurrentCompleted={isCompleted}
            mode={mode}
          />
        </div>
      </div>
    </div>
  );
}

function LessonSidebar({
  stage,
  lessons,
  activeLessonId,
  courseSlug,
  isCurrentCompleted,
  mode = "student",
}: {
  stage: CourseStage;
  lessons: CourseLesson[];
  activeLessonId: number;
  courseSlug: string;
  isCurrentCompleted: boolean;
  mode?: LessonPageMode;
}) {
  const preview = useCoursePreview();
  const completedCount = lessons.filter(
    (item) => item.isCompleted || (item.hasQuiz && item.isPassed) || (item.id === activeLessonId && isCurrentCompleted),
  ).length;

  return (
    <aside className="order-2 rounded-xl border border-[#cbd8d4] bg-white p-3 sm:p-4 lg:order-none" aria-label="فصول المرحلة">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#202724]">فصول المرحلة</h2>
        <span className="text-[11px] font-medium text-[#00655c]">{lessons.length} فصول</span>
      </div>
      <ol className="flex flex-col gap-1.5">
        {lessons.map((item, index) => {
          const Icon = lessonIcon(item.type);
          const active = item.id === activeLessonId;
          const complete = item.isCompleted || (item.hasQuiz && item.isPassed) || (active && isCurrentCompleted);
          const name = lessonTypeName(item.type, item.typeLabel);

          return (
            <li key={item.id}>
              <Link
                href={lessonHref(preview, courseSlug, stage, item, mode)}
                aria-current={active ? "step" : undefined}
                className={`grid min-h-[64px] grid-cols-[20px_minmax(0,1fr)_20px] items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                  active
                    ? "border-[#008075] bg-[#f0f5f2]"
                    : "border-transparent hover:border-[#d9e5e1] hover:bg-[#f7faf8]"
                }`}
              >
                <span className="flex size-5 items-center justify-center text-[#00856a]">
                  {complete ? <CheckCircle2 aria-hidden="true" className="size-3.5" /> : <Circle aria-hidden="true" className="size-3.5 text-[#87948f]" />}
                </span>
                <span className="min-w-0 text-right">
                  <span className="block truncate text-xs font-semibold text-[#202724]">
                    {index + 1}. {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#69726f]">
                    {name}{item.subtitle ? ` · ${item.subtitle}` : ""}
                  </span>
                </span>
                <Icon aria-hidden="true" className="size-4 justify-self-end text-[#34413e]" strokeWidth={1.7} />
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="sr-only">أتممت {completedCount} من {lessons.length} فصول المرحلة.</p>
    </aside>
  );
}

function CompletionButton({
  onComplete,
  isCompleted,
  isCompleting,
  returnHref,
}: {
  onComplete: () => void;
  isCompleted: boolean;
  isCompleting: boolean;
  returnHref: string;
}) {
  if (useCoursePreview()) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onComplete}
        disabled={isCompleted || isCompleting}
        className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#087c5b] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#006b50] disabled:cursor-default disabled:opacity-90"
      >
        {isCompleting ? (
          <BookLoader size="xs" tone="inverse" showLabel={false} label="جارٍ حفظ تقدم الدرس" />
        ) : (
          <CheckCircle2 aria-hidden="true" className="size-3.5" />
        )}
        {isCompleting ? "جارٍ الحفظ" : isCompleted ? "مكتمل (تم)" : "تحديد كمكتمل"}
      </button>
      {isCompleted ? (
        <Link
          href={returnHref}
          className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#00655c] bg-white px-3 text-[11px] font-semibold text-[#00655c] transition-colors hover:bg-[#f0f5f2]"
        >
          <ArrowRight aria-hidden="true" className="size-3.5" />
          العودة للمرحلة
        </Link>
      ) : null}
    </div>
  );
}

function VideoLessonCard({
  lesson,
  onComplete,
  isCompleted,
  isCompleting,
  returnHref,
}: {
  lesson: CourseLesson;
  onComplete: () => void;
  isCompleted: boolean;
  isCompleting: boolean;
  returnHref: string;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#cbd8d4] bg-white">
      <div className="relative aspect-video bg-[#292e2d]">
        {lesson.fileUrl ? (
          <video
            key={lesson.fileUrl}
            src={lesson.fileUrl}
            controls
            playsInline
            preload="metadata"
            aria-label={lesson.title}
            className="size-full bg-[#292e2d] object-contain"
          />
        ) : (
          <MediaUnavailable label="ملف الفيديو غير متاح" />
        )}
        <span className="pointer-events-none absolute top-4 right-4 rounded bg-black/35 px-2 py-1 text-[10px] text-white">
          {lessonTypeName(lesson.type, lesson.typeLabel)}
        </span>
      </div>
      <div className="flex flex-col gap-4 border-t border-[#e0e7e4] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
        <div className="min-w-0">
          <span className="text-[10px] font-medium text-[#008075]">{lessonTypeName(lesson.type, lesson.typeLabel)}</span>
          <h1 className="mt-1 break-words text-base font-bold leading-7 text-[#181d1c] sm:text-lg">{lesson.title}</h1>
          {lesson.subtitle ? <p className="mt-1 text-xs leading-5 text-[#69726f]">{lesson.subtitle}</p> : null}
        </div>
        <CompletionButton onComplete={onComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={returnHref} />
      </div>
    </section>
  );
}

function AudioLessonCard({
  lesson,
  onComplete,
  isCompleted,
  isCompleting,
  returnHref,
}: {
  lesson: CourseLesson;
  onComplete: () => void;
  isCompleted: boolean;
  isCompleting: boolean;
  returnHref: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const progress = duration > 0 ? currentTime / duration : 0;

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seekBy = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
    setCurrentTime(audio.currentTime);
  };

  const seekWaveform = (event: MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (bounds.right - event.clientX) / bounds.width));
    audio.currentTime = fraction * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.25, 1.5, 2];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#ffd34f] text-[#735a00]">
            <Headphones aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <span className="text-[10px] font-medium text-[#9a7800]">{lessonTypeName(lesson.type, lesson.typeLabel)}</span>
            <h1 className="mt-0.5 break-words text-base font-bold leading-7 text-[#181d1c] sm:text-lg">{lesson.title}</h1>
            {lesson.subtitle ? <p className="mt-0.5 text-xs text-[#69726f]">{lesson.subtitle}</p> : null}
          </div>
        </div>
        <CompletionButton onComplete={onComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={returnHref} />
      </div>

      <div className="rounded-2xl border border-[#cbd8d4] bg-[#eff5f2] px-4 py-8 sm:px-7 sm:py-10">
        {lesson.fileUrl ? (
          <>
            <div
              role="slider"
              aria-label="موضع التشغيل"
              aria-valuemin={0}
              aria-valuemax={Math.floor(duration || 0)}
              aria-valuenow={Math.floor(currentTime)}
              tabIndex={0}
              onClick={seekWaveform}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") seekBy(5);
                if (event.key === "ArrowRight") seekBy(-5);
              }}
              className="flex h-24 cursor-pointer items-center justify-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#008075] sm:gap-3"
            >
              {waveformBars.map((height, index) => (
                <span
                  key={`${index}-${height}`}
                  aria-hidden="true"
                  className={`w-1.5 max-w-[3.5%] shrink rounded-full transition-colors sm:w-[6px] ${index / waveformBars.length <= progress ? "bg-[#006f65]" : "bg-[#b8c7c2]"}`}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] font-medium text-[#34413e]" dir="ltr">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </>
        ) : <MediaUnavailable label="ملف الصوت غير متاح" />}
      </div>

      {lesson.fileUrl ? (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMuted((value) => {
              const next = !value;
              if (audioRef.current) audioRef.current.muted = next;
              return next;
            })}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            className="flex size-9 items-center justify-center rounded-full bg-[#eff5f2] text-[#34413e] hover:bg-[#e0ece7]"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => seekBy(-10)} aria-label="رجوع عشر ثوانٍ" className="flex size-9 items-center justify-center rounded-full bg-[#eff5f2] text-[#34413e] hover:bg-[#e0ece7]"><RotateCcw className="size-4" /></button>
            <button type="button" onClick={() => void togglePlayback()} aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"} className="flex size-14 items-center justify-center rounded-full bg-[#00655c] text-white shadow-sm hover:bg-[#00554e]">
              {isPlaying ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
            </button>
            <button type="button" onClick={() => seekBy(10)} aria-label="تقديم عشر ثوانٍ" className="flex size-9 items-center justify-center rounded-full bg-[#eff5f2] text-[#34413e] hover:bg-[#e0ece7]"><RotateCw className="size-4" /></button>
          </div>
          <button type="button" onClick={cyclePlaybackRate} aria-label="تغيير سرعة التشغيل" className="min-w-12 rounded-lg border border-[#cbd8d4] bg-white px-2 py-1.5 text-[11px] font-medium text-[#202724]">{playbackRate}x</button>
          <audio
            ref={audioRef}
            src={lesson.fileUrl ?? undefined}
            preload="metadata"
            className="sr-only"
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onDurationChange={(event) => setDuration(event.currentTarget.duration)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
      ) : null}

    </section>
  );
}

function PdfLessonCard({
  lesson,
  onComplete,
  isCompleted,
  isCompleting,
  returnHref,
}: {
  lesson: CourseLesson;
  onComplete: () => void;
  isCompleted: boolean;
  isCompleting: boolean;
  returnHref: string;
}) {
  const [zoom, setZoom] = useState(100);
  const pdfSrc = useMemo(
    () => lesson.fileUrl ? `${lesson.fileUrl}#toolbar=0&navpanes=0&zoom=${zoom}` : "",
    [lesson.fileUrl, zoom],
  );

  return (
    <section className="overflow-hidden rounded-xl border border-[#cbd8d4] bg-[#eaf0ed] p-3 sm:p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#cbd8d4] pb-3 text-xs">
        <div className="flex min-w-0 items-center gap-2 text-[#34413e]">
          <FileText aria-hidden="true" className="size-4 shrink-0 text-[#a34e3d]" />
          <span className="truncate font-medium">{lesson.title} · ملف PDF</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setZoom((value) => Math.max(75, value - 10))} aria-label="تصغير" className="flex size-8 items-center justify-center rounded-md hover:bg-white"><ZoomOut className="size-4" /></button>
          <span className="min-w-10 text-center text-[10px]" dir="ltr">{zoom}%</span>
          <button type="button" onClick={() => setZoom((value) => Math.min(150, value + 10))} aria-label="تكبير" className="flex size-8 items-center justify-center rounded-md hover:bg-white"><ZoomIn className="size-4" /></button>
          {lesson.fileUrl ? (
            <a
              href={`/api/course-file?url=${encodeURIComponent(lesson.fileUrl)}&download=1&name=${encodeURIComponent(`${lesson.title}.pdf`)}`}
              download={`${lesson.title}.pdf`}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-[#00655c] px-2.5 text-[10px] font-semibold text-white hover:bg-[#00554e]"
            >
              <ArrowDownToLine className="size-3.5" /> تحميل
            </a>
          ) : null}
        </div>
      </div>

      {lesson.fileUrl ? (
        <iframe
          key={pdfSrc}
          title={`معاينة ملف ${lesson.title}`}
          src={pdfSrc}
          className="h-[min(68vh,720px)] min-h-[420px] w-full rounded-lg border border-[#cbd8d4] bg-white"
        />
      ) : <MediaUnavailable label="ملف PDF غير متاح" />}

      <div className="mt-4 flex justify-end">
        <CompletionButton onComplete={onComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={returnHref} />
      </div>
    </section>
  );
}

function TextLessonCard({
  lesson,
  description,
  isLoading,
  onComplete,
  isCompleted,
  isCompleting,
  returnHref,
}: {
  lesson: CourseLesson;
  description: string | null;
  isLoading: boolean;
  onComplete: () => void;
  isCompleted: boolean;
  isCompleting: boolean;
  returnHref: string;
}) {
  return (
    <section className="rounded-xl border border-[#cbd8d4] bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <span className="text-[10px] font-medium text-[#008075]">{lessonTypeName(lesson.type, lesson.typeLabel)}{lesson.subtitle ? ` · ${lesson.subtitle}` : ""}</span>
          <h1 className="mt-1 break-words border-b border-[#cbd8d4] pb-3 text-xl font-bold leading-9 text-[#181d1c] sm:text-2xl">{lesson.title}</h1>
        </div>
        <CompletionButton onComplete={onComplete} isCompleted={isCompleted} isCompleting={isCompleting} returnHref={returnHref} />
      </div>
      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center py-3">
          <BookLoader label="جارٍ تحميل نص الدرس" />
        </div>
      ) : description ? (
        <CourseLessonTextContent title={lesson.title} subtitle={lesson.subtitle} content={description} className="mt-0 border-0 p-0" />
      ) : (
        <p role="status" className="rounded-lg bg-[#fff8e6] px-3 py-3 text-xs leading-6 text-[#795b0c]">تعذر تحميل نص هذا الدرس.</p>
      )}
    </section>
  );
}

function LessonPagination({
  previousHref,
  nextHref,
}: {
  previousHref: string | null;
  nextHref: string | null;
}) {
  return (
    <nav aria-label="التنقل بين الفصول" className="flex min-h-[62px] items-center justify-between gap-3 rounded-xl border border-[#cbd8d4] bg-white p-3">
      {previousHref ? (
        <Link href={previousHref} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-[11px] font-medium text-[#181d1c] hover:bg-[#e4eeea]"><ArrowRight aria-hidden="true" className="size-3.5" /> الفصل السابق</Link>
      ) : <span aria-disabled="true" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e1e7e4] bg-[#f7f9f8] px-3 text-[11px] text-[#89938f]"><ArrowRight aria-hidden="true" className="size-3.5" /> الفصل السابق</span>}
      {nextHref ? (
        <Link href={nextHref} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#00655c] px-3 text-[11px] font-semibold text-white hover:bg-[#00554e]">الفصل التالي <ArrowLeft aria-hidden="true" className="size-3.5" /></Link>
      ) : <span aria-disabled="true" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e1e7e4] bg-[#f7f9f8] px-3 text-[11px] text-[#89938f]">الفصل التالي <ArrowLeft aria-hidden="true" className="size-3.5" /></span>}
    </nav>
  );
}

function LockedLessonCard({ message, returnHref }: { message: string | null; returnHref: string }) {
  return (
    <section className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[#cbd8d4] bg-white p-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#f0f5f2] text-[#66716d]"><LockKeyhole aria-hidden="true" className="size-5" /></span>
      <h1 className="mt-3 text-base font-bold text-[#202724]">هذا الفصل مغلق حاليًا</h1>
      <p className="mt-1 max-w-md text-xs leading-6 text-[#69726f]">{message || "أكملي الفصل السابق ومتطلباته لفتح هذا الفصل."}</p>
      <Link href={returnHref} className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-[#00655c] px-4 text-xs font-semibold text-white">العودة للمرحلة</Link>
    </section>
  );
}

function MediaUnavailable({ label }: { label: string }) {
  return (
    <div className="flex size-full min-h-[240px] flex-col items-center justify-center gap-2 bg-[#292e2d] px-5 text-center text-white">
      <FileText aria-hidden="true" className="size-7 text-white/70" />
      <p className="text-xs text-white/80">{label}</p>
    </div>
  );
}

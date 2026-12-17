"use client";

import Image from "next/image";
import { FileText, Image as ImageIcon, Mic, Pause, Play, RotateCcw, Square, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/src/components/ui/button";
import CircularLoader from "@/src/components/CircularLoader";
import { encodeAudioToMp3 } from "@/src/features/products/components/quiz/encodeAudioToMp3";
import { SelectedMediaPreview } from "@/src/features/products/components/quiz/SelectedMediaPreview";
import type {
  CourseQuizAttempt,
  CourseQuizQuestion,
} from "@/src/features/products/data/courseStages";

type Props = {
  title: string;
  questions: CourseQuizQuestion[];
  attempt: CourseQuizAttempt | null;
  selectedFiles: Record<number, File>;
  isEditable: boolean;
  isSubmitting: boolean;
  canSubmit: boolean;
  submitError: string | null;
  onFileChange: (questionId: number, file: File | null) => void;
  onSubmit: () => void;
  onBack: () => void;
};

function submissionTypeName(type: CourseQuizQuestion["type"]): string {
  switch (type) {
    case "image": return "صورة";
    case "audio": return "صوت";
    case "video": return "فيديو";
    case "file": return "ملف";
    default: return "ملف";
  }
}

function SubmissionIcon({ type }: { type: CourseQuizQuestion["type"] }) {
  const Icon = type === "image" ? ImageIcon : type === "audio" ? Mic : type === "video" ? Video : FileText;
  return <Icon aria-hidden="true" className="size-4" />;
}

export function AudioRecorder({
  questionId,
  file,
  maxKilobytes,
  externalError,
  onFileChange,
}: {
  questionId: number;
  file: File | undefined;
  maxKilobytes: number;
  externalError?: string | null;
  onFileChange: (file: File | null) => void;
}) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackUrlRef = useRef<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isEncoding, setIsEncoding] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (playbackUrlRef.current) {
      URL.revokeObjectURL(playbackUrlRef.current);
      playbackUrlRef.current = null;
    }

    if (!file || !audio) {
      if (audio) {
        audio.removeAttribute("src");
        audio.load();
      }
      setIsPlaying(false);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    playbackUrlRef.current = objectUrl;
    audio.src = objectUrl;
    audio.load();

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      URL.revokeObjectURL(objectUrl);
      if (playbackUrlRef.current === objectUrl) {
        playbackUrlRef.current = null;
      }
      setIsPlaying(false);
    };
  }, [file]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  function stopStream() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function startRecording() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("تسجيل الصوت غير مدعوم في هذا المتصفح. جرّبي استخدام Chrome أو Edge.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const supportedMimeType = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ].find((mimeType) => MediaRecorder.isTypeSupported(mimeType));
      const recorder = new MediaRecorder(stream, supportedMimeType ? { mimeType: supportedMimeType } : undefined);

      chunksRef.current = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || chunksRef.current[0]?.type || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setIsRecording(false);
        stopStream();

        if (blob.size <= 0) {
          setError("لم يتم التقاط صوت. تأكدي من تشغيل الميكروفون ثم أعيدي التسجيل.");
          return;
        }

        setIsEncoding(true);
        void encodeAudioToMp3(blob)
          .then((mp3Blob) => {
            if (mp3Blob.size > maxKilobytes * 1024) {
              setError(`حجم التسجيل تجاوز الحد الأقصى (${Math.ceil(maxKilobytes / 1024)} ميجابايت). أعيدي التسجيل لمدة أقصر.`);
              return;
            }
            onFileChange(new File([mp3Blob], `audio-answer-${questionId}.mp3`, { type: "audio/mpeg" }));
          })
          .catch(() => {
            setError("تعذر تجهيز ملف الصوت بصيغة MP3. أعيدي التسجيل وحاولي مرة أخرى.");
          })
          .finally(() => {
            setIsEncoding(false);
          });
      };

      setElapsedSeconds(0);
      setIsRecording(true);
      recorder.start();
      timerRef.current = setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    } catch {
      stopStream();
      setError("لم نتمكن من استخدام الميكروفون. اسمحي للموقع بالوصول إليه ثم أعيدي المحاولة.");
    }
  }

  function clearRecording() {
    audioRef.current?.pause();
    if (playbackUrlRef.current) URL.revokeObjectURL(playbackUrlRef.current);
    playbackUrlRef.current = null;
    if (audioRef.current) audioRef.current.removeAttribute("src");
    setIsPlaying(false);
    setElapsedSeconds(0);
    setError(null);
    onFileChange(null);
  }

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !file) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    setError(null);
    try {
      if (!playbackUrlRef.current) {
        const objectUrl = URL.createObjectURL(file);
        playbackUrlRef.current = objectUrl;
        audio.src = objectUrl;
        audio.load();
      }
      if (audio.ended) {
        audio.currentTime = 0;
      }
      audio.muted = false;
      audio.volume = 1;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setError("تعذر تشغيل التسجيل. أعيدي التسجيل وحاولي مرة أخرى.");
    }
  }

  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="rounded-xl border border-[#d4e0dc] bg-[#eff5f2] px-4 py-4 text-center sm:px-6" dir="rtl">
      <p className="text-sm font-bold text-[#181d1c]">
        {isRecording ? "جاري تسجيل إجابتك الصوتية" : isEncoding ? "جاري تجهيز ملف الصوت (MP3)…" : file ? "تم تسجيل إجابتك الصوتية" : "سجل إجابتك الصوتية"}
      </p>
      <p className="mt-2 text-xl font-bold tabular-nums text-[#00655c]">{minutes}:{seconds}</p>
      <div className="my-3 flex h-8 items-center justify-center gap-1" aria-hidden="true">
        {[12, 21, 16, 28, 19, 30, 15, 24, 13, 20, 11].map((height, index) => (
          <span key={index} className={`block w-1 rounded-full bg-[#008075] ${isRecording ? "audio-wave-bar" : ""}`} style={{ height: `${height}px`, animationDelay: `${index * 70}ms` }} />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {isRecording ? (
          <Button type="button" className="h-9 gap-2 rounded-full bg-[#bf1b22] px-5 text-white hover:bg-[#a4161c]" onClick={() => recorderRef.current?.stop()}>
            <Square aria-hidden="true" className="size-3.5 fill-current" /> إيقاف التسجيل
          </Button>
        ) : isEncoding ? (
          <Button type="button" disabled className="h-9 gap-2 rounded-full bg-[#00655c] px-5 text-white">
            <CircularLoader size="sm" /> جاري التحويل إلى MP3…
          </Button>
        ) : file ? (
          <>
            <Button type="button" className="h-9 gap-1.5 rounded-full px-4" onClick={() => void togglePlayback()}>
              {isPlaying ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
              {isPlaying ? "إيقاف الاستماع" : "استمع للإجابة"}
            </Button>
            <Button type="button" className="h-9 gap-1.5 rounded-full bg-[#bf1b22] px-5 text-white hover:bg-[#a4161c]" onClick={() => { clearRecording(); void startRecording(); }}>
              <RotateCcw aria-hidden="true" className="size-3.5" /> إعادة التسجيل
            </Button>
          </>
        ) : (
          <Button type="button" className="h-9 gap-2 rounded-full bg-[#bf1b22] px-5 text-white hover:bg-[#a4161c]" onClick={() => void startRecording()}>
            <Mic aria-hidden="true" className="size-4" /> بدء التسجيل
          </Button>
        )}
      </div>
      <audio
        ref={audioRef}
        preload="auto"
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setError("تعذر تشغيل ملف الصوت. أعيدي التسجيل وحاولي مرة أخرى.");
        }}
        className="sr-only"
      />
      {file ? <p className="mt-2 text-xs font-medium text-[#53625d]">التسجيل جاهز للإرسال</p> : null}
      {error || externalError ? <p role="alert" className="mt-3 text-xs font-medium text-[#a42323]">{error || externalError}</p> : null}
    </div>
  );
}

function attemptPresentation(attempt: CourseQuizAttempt | null) {
  if (attempt?.status === "pending") {
    return {
      label: attempt.statusLabel || "تم التسليم وبانتظار المراجعة",
      message: attempt.feedback || "تم استلام تسليمك بنجاح، ويقوم المعلم بمراجعته حالياً.",
      classes: "border-[#f1d1a5] bg-[#fff5e5] text-[#774700]",
    };
  }

  if (attempt?.status === "accepted") {
    return {
      label: attempt.statusLabel || "مقبولة",
      message: attempt.feedback || "أحسنت! تم قبول المهمة بنجاح.",
      classes: "border-[#a9dfc9] bg-[#e8f8f1] text-[#07583e]",
    };
  }

  if (attempt?.status === "rejected") {
    return {
      label: attempt.statusLabel || "مرجعة للتعديل",
      message: attempt.feedback || "راجع الملاحظات ثم عدّل التسليم وأرسله مرة أخرى.",
      classes: "border-[#f1c4bf] bg-[#fff0ee] text-[#8f2424]",
    };
  }

  return null;
}

function SubmittedAnswer({ question }: { question: CourseQuizQuestion }) {
  const fileUrl = question.submittedFile;

  if (fileUrl && question.type === "image") {
    return (
      <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 text-sm font-medium text-primary">
        <Image src={fileUrl} alt="التسليم المرسل" width={85} height={63} unoptimized className="size-[63px] rounded-lg object-cover" />
        <span>عرض الصورة المرسلة</span>
      </a>
    );
  }

  if (fileUrl && question.type === "audio") {
    return <audio controls preload="metadata" src={fileUrl} className="w-full" aria-label="التسجيل الصوتي المرسل" />;
  }

  if (fileUrl && question.type === "video") {
    return <video controls preload="metadata" src={fileUrl} className="max-h-80 w-full rounded-lg bg-black" aria-label="الفيديو المرسل" />;
  }

  if (fileUrl) {
    return <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline">فتح الملف المرسل</a>;
  }

  return question.submittedText ? <p className="text-sm leading-7 text-[#3e4947]">{question.submittedText}</p> : <p className="text-sm text-[#69726f]">لا يوجد ملف مرفق في بيانات المحاولة.</p>;
}

export default function CoursePerformanceTaskView({
  title,
  questions,
  attempt,
  selectedFiles,
  isEditable,
  isSubmitting,
  canSubmit,
  submitError,
  onFileChange,
  onSubmit,
  onBack,
}: Props) {
  const presentation = attemptPresentation(attempt);
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});
  const submittedQuestions = attempt?.questions ?? [];

  return (
    <div className="flex flex-col gap-6" dir="rtl">
      <section className="flex flex-col gap-4 rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-label="تفاصيل المهمة الأدائية">
        <div className="flex flex-wrap items-start justify-between gap-4" dir="rtl">
          {presentation ? (
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${presentation.classes}`}>
              {presentation.label}
            </span>
          ) : <span />}
          <div className="min-w-0 flex-1 text-right">
            <p className="text-xs font-semibold text-primary">مهمة أدائية تطبيقية</p>
            <h1 className="mt-2 break-words text-xl font-bold text-[#181d1c] sm:text-2xl">{title}</h1>
          </div>
        </div>

        {questions.map((question, index) => (
          <div key={question.id} className="rounded-lg bg-[#f7faf8] p-4 text-right">
            {questions.length > 1 ? <p className="mb-2 text-xs font-semibold text-primary">السؤال {index + 1}</p> : null}
            {questions.length > 1 ? <p className="text-base font-semibold leading-7 text-[#181d1c]">{question.text}</p> : null}
            {question.studentHint ? <p className="mt-2 text-sm leading-7 text-[#3e4947]">{question.studentHint}</p> : null}
          </div>
        ))}

        {presentation ? (
          <div className={`rounded-xl border px-4 py-3 text-sm leading-7 ${presentation.classes}`} role="status">
            <p>{presentation.message}</p>
            {attempt?.createdAt ? <p className="mt-1 text-xs">تاريخ التسليم: {new Date(attempt.createdAt).toLocaleString("ar-EG")}</p> : null}
          </div>
        ) : null}
      </section>

      {submittedQuestions.length > 0 ? (
        <section className="rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-labelledby="submitted-performance-task-title">
          <h2 id="submitted-performance-task-title" className="text-lg font-bold text-[#181d1c] sm:text-xl">التسليم المرسل</h2>
          <div className="mt-4 flex flex-col gap-4">
            {submittedQuestions.map((question) => (
              <div key={question.id} className="flex flex-col gap-3 rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#181d1c]">
                  <SubmissionIcon type={question.type} />
                  <span>{submissionTypeName(question.type)}</span>
                </div>
                <SubmittedAnswer question={question} />
                {question.adminComment ? <p className="text-sm leading-6 text-[#3e4947]">ملاحظة المعلم: {question.adminComment}</p> : null}
              </div>
            ))}
          </div>
          {attempt?.status === "accepted" && attempt.feedback ? <p className="mt-4 rounded-xl bg-[#e8f8f1] p-4 text-sm leading-7 text-[#07583e]">ملاحظة المعلم: {attempt.feedback}</p> : null}
        </section>
      ) : null}

      {isEditable ? (
        <section className="rounded-xl border border-[#bdc9c6] bg-white p-4 shadow-sm sm:p-6" aria-labelledby="performance-task-submission-title">
          <div className="text-right">
            <h2 id="performance-task-submission-title" className="text-xl font-bold text-[#181d1c]">منطقة التسليم</h2>
            <p className="mt-2 text-sm leading-6 text-[#3e4947]">ارفعي الإجابة بالنوع المطلوب للمهمة كما حدده السؤال.</p>
          </div>

          <div className="mt-4 flex flex-wrap justify-start gap-2">
            {Array.from(new Set(questions.map((question) => question.type))).map((type) => (
              <span key={type} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
                <SubmissionIcon type={type} />
                {submissionTypeName(type)}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {questions.map((question, index) => {
              const maxKilobytes =
                question.type === "video"
                  ? Math.max(question.upload?.maxKilobytes ?? 0, 204800)
                  : (question.upload?.maxKilobytes ?? 51200);
              const selectedFile = selectedFiles[question.id];

              return (
                <div key={question.id} className="rounded-2xl border border-[#bdc9c6] bg-[#f0f5f2] p-4 text-right">
                  <label htmlFor={`performance-upload-${question.id}`} className="block text-sm font-semibold text-[#181d1c]">
                    {`إرفاق ${submissionTypeName(question.type)}`}{questions.length > 1 ? ` · ${index + 1}` : ""}
                  </label>
                  {question.type === "audio" ? (
                    <div className="mt-3">
                      <AudioRecorder
                        questionId={question.id}
                        file={selectedFile}
                        maxKilobytes={question.upload?.maxKilobytes ?? 20480}
                        onFileChange={(file) => {
                          setUploadErrors((current) => ({ ...current, [question.id]: "" }));
                          onFileChange(question.id, file);
                        }}
                      />
                    </div>
                  ) : (
                    <>
                  <div className="mt-3 flex flex-col gap-3 rounded-xl border border-[#bdc9c6] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                    <label htmlFor={`performance-upload-${question.id}`} className="cursor-pointer text-sm font-semibold text-primary">
                      {selectedFile ? "تغيير الملف" : `اختيار ${submissionTypeName(question.type)}`}
                    </label>
                    <span className="min-w-0 break-all text-sm text-[#181d1c]">
                      {selectedFile?.name ?? "لم يتم اختيار ملف"}
                    </span>
                    <input
                      id={`performance-upload-${question.id}`}
                      type="file"
                      accept={question.upload?.accept}
                      required
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0] ?? null;
                        if (file && file.size > maxKilobytes * 1024) {
                          setUploadErrors((current) => ({ ...current, [question.id]: `حجم الملف يتجاوز الحد الأقصى (${Math.ceil(maxKilobytes / 1024)} ميجابايت).` }));
                          event.currentTarget.value = "";
                          onFileChange(question.id, null);
                          return;
                        }
                        setUploadErrors((current) => ({ ...current, [question.id]: "" }));
                        onFileChange(question.id, file);
                      }}
                    />
                    <Button type="button" variant="outline" className="h-10 shrink-0" onClick={() => document.getElementById(`performance-upload-${question.id}`)?.click()}>
                      استعراض الملفات
                    </Button>
                  </div>
                  {selectedFile ? <SelectedMediaPreview file={selectedFile} type={question.type} /> : null}
                  {question.upload?.mimes.length ? <p className="mt-2 text-xs text-[#69726f]">الأنواع المسموحة: {question.upload.mimes.join("، ")} · الحد الأقصى {Math.ceil(maxKilobytes / 1024)} ميجابايت</p> : null}
                    </>
                  )}
                  {uploadErrors[question.id] ? <p role="alert" className="mt-2 text-xs text-[#b42318]">{uploadErrors[question.id]}</p> : null}
                </div>
              );
            })}
          </div>

          {submitError ? <p role="alert" className="mt-4 rounded-lg bg-[#fff0ee] p-3 text-sm text-[#8f2424]">{submitError}</p> : null}
          <div className="mt-5 flex justify-start border-t border-[#e5ece9] pt-4">
            <Button type="button" className="h-12 min-w-52 px-7" disabled={!canSubmit || isSubmitting} onClick={onSubmit}>
              {isSubmitting ? <><CircularLoader size="sm" className="text-white" label="جارٍ إرسال المهمة" /> جاري الإرسال...</> : attempt?.status === "rejected" ? "تعديل وإعادة التسليم" : "إرسال المهمة"}
            </Button>
          </div>
        </section>
      ) : null}

      {!isEditable && attempt?.status === "rejected" ? (
        <div className="flex justify-start">
          <Button type="button" variant="outline" onClick={onBack}>العودة إلى المرحلة</Button>
        </div>
      ) : null}
    </div>
  );
}

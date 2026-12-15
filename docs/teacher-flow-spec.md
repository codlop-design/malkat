# خطة ومواصفات فلو المعلم (Teacher Flow) — الحالة الحالية والمراجعة مع الباك إند

> هذا الملف يوثق كل ما تم تنفيذه في الفرونت إند لفلو المعلم (المهام **31 إلى 38**) والربط مع الـ V2 APIs (`/api/v2/teacher/*`)، بالإضافة للنقاط المتبقية ونقاط النقاش مع الباك إند.

---

## 1. ملخص الشاشات والمسارات في الفرونت إند (`/teacher`)

| # | الشاشة / المهمة | المسار في الفرونت | الـ API المستخدم (`/api/v2`) | الحالة |
|---|---|---|---|---|
| 31 | الدخول ولوحة المعلم الرئيسية | `/teacher` | `GET /teacher` | ✅ منفّذ بالكامل (مع عرض البرنامج المسند مباشرة) |
| 32 | مسار تأهيل المعلم | `/teacher/qualification` | `GET /teacher/qualification` · `POST /teacher/qualification` · `POST /teacher/qualification/{itemSlug}` | ✅ منفّذ (رفع/معاينة/إعادة رفع فيديو داخل الصفحة) |
| — | البرنامج المسند للمعلم | معروض مباشرة في `/teacher` | `GET /teacher` | ✅ تم دمج العرض في الرئيسية وإلغاء صفحة `/teacher/courses` |
| 33 & 34 | إضافة ومتابعة الطلاب | `/teacher/students` · `/teacher/students/[slug]` | `GET/POST /teacher/students` · `GET/POST /teacher/students/{studentSlug}` · `PATCH /teacher/students/{studentSlug}/toggle-status` | ✅ منفّذ بالكامل (جدول، بحث، فلترة، إضافة/تعديل، إيقاف/تفعيل، تفاصيل + شريط تقدم) |
| 35, 36, 37 | مراجعة التسليمات وتصحيح التقويم والمهام الأدائية | `/teacher/corrections` · `/teacher/corrections/[slug]` | `GET /teacher/corrections` · `GET /teacher/corrections/{correctionSlug}` · `POST /teacher/corrections/{correctionSlug}` | ✅ منفّذ بالكامل (بحث، فلاتر، معاينة جميع الأنواع، اعتماد/إرجاع بملاحظة) |
| 38 | تقارير المعلم | `/teacher/reports` | `GET /teacher/reports` | ✅ منفّذ بالكامل (ملخص، نسب إنجاز الطلاب، المنتظرة، المتأخرة، فلاتر التاريخ) |

---

## 2. تفاصيل ما تم تنفيذه في الفرونت إند وما تم تأكيده من الباك إند

### الخطوة 1: الدخول والتوجيه (مهمة #31) — ✅ منفّذ
* **في الباك إند:** `POST /api/v2/auth/login` يرجع `user_type: "instructor"` و `qualification_status` و `qualification_status_label`.
* **في الفرونت إند:**
  * [roles.ts](file:///d:/codlop/malekat/malkat-website/src/features/auth/roles.ts) و[completeLoginSuccess.ts](file:///d:/codlop/malekat/malkat-website/src/features/auth/completeLoginSuccess.ts): توجيه المعلم (`instructor`) تلقائياً إلى `/teacher` بعد تسجيل الدخول.
  * [teacher/layout.tsx](file:///d:/codlop/malekat/malkat-website/src/app/(site)/teacher/layout.tsx): حماية جميع مسارات `/teacher/*` على السيرفر للمصادقة وللدور `instructor` فقط، مع قائمة جانبية متجاوبة في [TeacherShell.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherShell.tsx).

---

### الخطوة 2: الصفحة الرئيسية للوحة المعلم (`/teacher`) — ✅ منفّذ
* **الـ API:** `GET /api/v2/teacher` (`DashboardController@index`)
* **الملفات:** [getTeacherDashboard.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/getTeacherDashboard.ts) و[TeacherDashboardOverview.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherDashboardOverview.tsx).
* **ما تم تأكيده من الباك إند:**
  * قيم `TeacherQualificationStatus`: `"pending"`, `"accepted"`, `"rejected"`.
  * الحقول الراجعة: `qualification_status`, `qualification_status_label`, `courses`, `students_count`, `max_students` (`25`), `overall_progress_percentage`, `pending_corrections_count`.
* **في الواجهة:** عرض حالة التأهيل، 4 بطاقات إحصائيات (الطلاب/السعة، الإنجاز العام، بانتظار التصحيح، واسم البرنامج المسند)، وبطاقة البرنامج التدريبي للمعلم بأزرار «طلاب البرنامج» و«معاينة البرنامج».

---

### الخطوة 3: مسار تأهيل المعلم (`/teacher/qualification`) — ✅ منفّذ (للرفع الحالي)
* **الـ API:**
  * `GET /api/v2/teacher/qualification`
  * `POST /api/v2/teacher/qualification` (`type`, `file`)
  * `POST /api/v2/teacher/qualification/{itemSlug}` (إعادة الرفع عند الرفض `rejected`)
* **الملفات:** [qualificationServer.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/qualificationServer.ts)، [qualificationClient.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/qualificationClient.ts)، [TeacherQualificationView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherQualificationView.tsx).
* **ما تم تأكيده من الباك إند:**
  * المتطلبات الـ 5 المعتمدة للمعلم في `StoreQualificationItemRequest`:
    * ملفات (`file` مخزنة بشكل خاص): `video` (`mp4, mov, avi, webm` حتى 100MB)، `personal_photo` (`jpg, jpeg, png, webm/webp` حتى 10MB)، `id_document` (`pdf, jpg, jpeg, png, webp` حتى 10MB).
    * نصوص (`value`): `national_id` (أرقام فقط)، `national_address`.
  * عنصر واحد فقط لكل نوع (`409` عند التكرار)، ويمكن التحديث/إعادة الرفع عبر `POST /v2/teacher/qualification/{itemSlug}` لأي عنصر حالته ليست `accepted`.
* **نقطة نقاش مع الباك إند:**
  * في ملف المهام (#32 و #13) المسار موصوف كـ «دروس ثم تقويم ومهام»؛ نؤكد مع الباك إند هل سيبقى رفع فيديو فقط أم سيُضاف له دروس وتقويم ومهام لاحقاً.

---

### الخطوة 4: البرامج وإدارة ومتابعة الطلاب (`/teacher/courses` · `/teacher/students` · `/teacher/students/[slug]`) — ✅ منفّذ
* **الـ APIs:**
  * `GET /api/v2/teacher/courses`: يرجع `[{ slug, title }]`.
  * `GET /api/v2/teacher/students`: فلاتر (`search`, `course_slug`, `is_active`, `page`, `per_page`) مع `meta.students_count` و `meta.max_students`.
  * `POST /api/v2/teacher/students` و `POST /api/v2/teacher/students/{studentSlug}`: الحقول المطلوبة هي `name` (3+ أحرف)، `email`، `phone_code` (`966`)، `phone` (`^5[0-9]{8}$`)، `course_slugs` (مصفوفة، ويتم تحديدها تلقائياً عند وجود برنامج واحد للمعلم).
  * `GET /api/v2/teacher/students/{studentSlug}`: يرجع تفاصيل الطالب شاملة `current_stage`, `last_submission_status`, `last_submission_status_label`, وتقدم الطالب في كل برنامج (`completed_lessons`, `total_lessons`, `progress_percentage`).
  * `PATCH /api/v2/teacher/students/{studentSlug}/toggle-status`: إيقاف / تفعيل حساب الطالب.
* **الملفات:** [coursesServer.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/coursesServer.ts)، [studentsServer.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/studentsServer.ts)، [studentsClient.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/studentsClient.ts)، [TeacherStudentsView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherStudentsView.tsx)، [TeacherStudentFormModal.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherStudentFormModal.tsx)، [TeacherStudentDetailView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherStudentDetailView.tsx).
* **ملاحظة:** إنشاء/تعديل/إيقاف الطلاب محمي في الباك إند والفرونت إند بشرط `qualification_status === "accepted"`.

---

## 3. الخطوات القادمة ونقاط النقاش مع الباك إند

### الخطوة 5: مراجعة التسليمات، التصحيح، والمهام الأدائية (`/teacher/corrections` · `/teacher/corrections/[slug]`) — ✅ منفّذ
* **الـ APIs:** `GET /teacher/corrections` · `GET /teacher/corrections/{correctionSlug}` · `POST /teacher/corrections/{correctionSlug}`.
* **ما تم تأكيده من الباك إند:**
  * يدعم التصنيفات (`assessment`, `performance_task`, `final_assessment`) والقوالب (`mcq`, `essay`, `image`, `text`, `audio`, `file`, `video`).
  * يرجع `reviewed_by_type` و `reviewed_by_name` عند الاعتماد.
  * إرسال التصحيح عبر مصفوفة `questions` (`question_id`, `is_correct`, `admin_comment`).
* **الملفات:** [correctionsServer.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/correctionsServer.ts)، [correctionsClient.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/correctionsClient.ts)، [TeacherCorrectionsView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherCorrectionsView.tsx)، [TeacherCorrectionDetailView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherCorrectionDetailView.tsx)، [corrections/page.tsx](file:///d:/codlop/malekat/malkat-website/src/app/(site)/teacher/corrections/page.tsx)، و[corrections/[slug]/page.tsx](file:///d:/codlop/malekat/malkat-website/src/app/(site)/teacher/corrections/[slug]/page.tsx).

### الخطوة 6: تقارير المعلم (`/teacher/reports`) — ✅ منفّذ
* **الـ API:** `GET /api/v2/teacher/reports` (فلاتر اختيارية: `course_slug`, `from_date`, `to_date`).
* **ما تم تأكيده من الباك إند:** يرجع `summary`، `students` (نسب الإنجاز، منتظر، متأخر)، `pending_corrections`، و `late_submissions`.
* **الملفات:** [reportsServer.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/reportsServer.ts)، [reportsClient.ts](file:///d:/codlop/malekat/malkat-website/src/features/teacher/api/reportsClient.ts)، [TeacherReportsView.tsx](file:///d:/codlop/malekat/malkat-website/src/features/teacher/components/TeacherReportsView.tsx)، و[reports/page.tsx](file:///d:/codlop/malekat/malkat-website/src/app/(site)/teacher/reports/page.tsx).

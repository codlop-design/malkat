# Profile integration

The personal information form is shared by student, instructor and organization accounts. Role comes from V2 `GET /auth/user`; it is not an editable profile field.

| UI | Endpoint | Integration |
| --- | --- | --- |
| Initial session | GET `/api/v2/auth/user` | AuthProvider and server session |
| Save details | PUT `/api/v2/auth/profile` | JSON: name, email, phone_code, phone |
| CSRF | GET `/api/v2/sanctum/csrf-cookie` | Before profile/password/logout mutations |
| Password | PUT `/api/v2/auth/change-password` | Existing password form |
| Favourites | GET `/api/v2/favourites/{category}` | Existing favourites panel |
| Orders | GET `/api/v2/orders` | Existing orders panel |
| Logout | POST `/api/v2/auth/logout` | Clear auth state after successful response |

ProfileController currently returns the base UserResource without V2 role fields. The frontend merges updated profile fields into the current user to preserve user_type and interest status.

Programs use GET /api/v2/student/courses, without frontend-only status filters. Progress and stage counts are taken directly from StudentCourseResource. Student certificate and assessment collections use the documented V2 student endpoints; no fake counts or progress are populated.

Design sizing for personal details: 1280px maximum shell; 305px sidebar; 20px gap; 18px card radius; 45px form controls; 48px save button. Below the desktop breakpoint the sidebar stacks above the content, and the form becomes one column on mobile.

Visual browser verification has not been performed. This update covers personal details styling and existing account integrations, not every frame in the Figma profile section.

## Student collections (Apidog contract)

- GET `/api/v2/student/certificates`: certificate cards, issued/pending status, certificate number and issue date. Pagination uses `page` and `per_page=15`.
- GET `/api/v2/student/assessments`: quiz title, program, score, status and available action flags. Null scores display an em dash. Pagination uses the same parameters.
- GET `/api/v2/courses/{slug}/certificate`: retrieves issued certificate details for the existing certificate viewer.
- Assessment actions currently link to the program because the list contract does not provide a lesson ID or review destination.

Contracts: https://bao7hnmp26.apidog.io/get-student-certificates-48453074e0 and https://bao7hnmp26.apidog.io/get-student-assessments-48453075e0.
The local backend branch was updated from origin/main and now registers all three student collection routes. Request failures are surfaced instead of being treated as empty collections.

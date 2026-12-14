# Frontend and API architecture

## Ownership

- `src/app`: Next routes and server composition.
- `src/features/auth`: session, login, user parsing and role contract.
- `src/features/layout/header`: shared responsive navigation and account controls.
- `src/features/<domain>/api`: domain requests and response mapping.
- `src/lib/apiClient.ts`: browser Axios, credentials and CSRF.
- `src/lib/apiServer.ts`, `serverApiHeaders.ts`: server requests with incoming session cookies.

## Roles

Laravel `UserType` defines `student`, `instructor`, `organization`.
V2 `GET /auth/user` and `POST /auth/login` return `user_type`, `interest_status`, and `interest_status_label` through `User/V2/UserResource`.
V1 user responses do not include these role fields. Unknown roles must not receive role-specific privileges. UI role visibility does not replace backend authorization.

## Local session

Current base URL: `http://localhost:8000/api/v2`.
Login waits for `GET /sanctum/csrf-cookie`, then posts `/auth/login` with credentials and `X-XSRF-TOKEN`. The browser and Laravel must both use localhost consistently.

## Confirmed V2 endpoints (relative to /api/v2)

| Area | Methods and paths |
| --- | --- |
| Session | GET `/sanctum/csrf-cookie`, POST `/auth/login`, GET `/auth/user`, POST `/auth/logout` |
| Registration | POST `/auth/register` |
| OTP | POST `/auth/otp/send`, `/auth/otp/verify` |
| Recovery | POST `/auth/password-reset/send`, `/verify`, `/reset` |
| Profile | PUT `/auth/profile`, `/auth/change-password` |
| Orders | GET/POST `/orders`, POST `/orders/free` |
| Favourites | POST `/favourites/toggle`; GET `/favourites/books`, `/courses`, `/services`, `/activities`, `/evidences` |
| Courses | GET `/courses/homepage`, `/courses/list`, `/courses/{slug}/details`, `/courses/{slug}/similar`, `/courses/{bundleSlug}` |
| Learning | GET `/courses/{slug}/stages`, `/courses/{slug}/lessons/{lesson}/description`, `/courses/{slug}/lessons/{lesson}/quiz`; POST `/courses/{slug}/lessons/{lesson}/quiz/submit` |
| Certificate | GET `/courses/{course:slug}/certificate` |
| Bundles | GET `/bundle-courses`, `/bundle-products`, `/bundle-products/{slug}/details` |
| Interest | GET `/applicant-types`, `/organization-types`, `/parternes-types`; POST `/user-interests` |
| Rating | POST `/rate`, GET `/rates/{type}/{slug}` |

Protected routes use `auth:sanctum` and `user.active`. Existing V2 routes do not expose notifications, organization member management, or an instructor workspace API. Those Figma actions require explicit API and page contracts before being wired. Do not invent endpoint names or unread counters.

Prefer V2 where registered. Legacy routes live under `/api` (not `/api/v1`); choose a legacy fallback explicitly per endpoint, never retry a mutation against another version automatically.

## Header composition

Keep navigation, account menu and notification panel as independent components. AuthProvider owns the current session; header components consume it. Role configuration belongs in auth/roles.ts. Guest, loading, authenticated and unknown-role states must be explicit. Account menus must close on navigation, outside click and Escape, expose expanded state, and preserve keyboard focus.

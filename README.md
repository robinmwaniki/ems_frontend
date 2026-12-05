# Employee Management System — Frontend

A role-aware single-page application for the Employee Management System, built with **React, TypeScript, and Vite**. It provides separate staff and employee workspaces and communicates with the EMS backend through HTTP APIs.

> This repository contains the frontend client. The backend is maintained in [employment-management-system](https://github.com/robinmwaniki/employment-management-system).

## Features

**Staff workspace**
- Staff dashboard and employee management.
- Department management.
- Leave and payroll pages.
- Announcements and user administration.

**Employee workspace**
- Employee dashboard and personal profile.
- Leave requests and history.
- Attendance and payroll information.
- Notifications and password change.

**Client capabilities**
- React Router navigation and protected role-aware routes.
- Axios API client with bearer-token attachment.
- Session-based token persistence.
- TanStack Query for server state.
- Zustand for client authentication state.
- Toast notifications.
- Vitest and Testing Library test tooling.

## Architecture

~~~mermaid
flowchart LR
    USER[User] --> APP[React Application]
    APP --> ROUTER[React Router]
    ROUTER --> GUARD[RequireAuth / Role Guard]
    GUARD --> STAFF[Staff Workspace]
    GUARD --> EMP[Employee Workspace]
    STAFF --> API[Axios API Client]
    EMP --> API
    API -->|JSON + Bearer token| SERVER[EMS Backend or Gateway]
    SERVER --> DB[(Backend Database)]
~~~

### Authentication and API request flow

~~~mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant Store as Zustand Store
    participant API as Axios Client
    participant Server as EMS API
    User->>UI: Submit login form
    UI->>Server: POST /api/auth/login
    Server-->>UI: Access token and user details
    UI->>Store: Save authentication state
    UI->>API: Request protected resource
    API->>API: Attach bearer token
    API->>Server: GET /api/...
    Server-->>API: JSON response
    API-->>UI: Update page state
~~~

## Technology stack

| Area | Technology |
| --- | --- |
| UI | React 19 |
| Language | TypeScript |
| Build / dev server | Vite 8 |
| Routing | React Router |
| HTTP | Axios |
| Server state | TanStack Query |
| Client state | Zustand |
| Notifications | React Hot Toast |
| Date utilities | date-fns |
| Tests | Vitest, Testing Library |
| Linting | ESLint |

## Getting started

### Prerequisites

- Node.js compatible with Vite 8 (Node.js 22.12+ recommended).
- npm.
- A reachable EMS backend or gateway.

### Clone and install

~~~bash
git clone https://github.com/robinmwaniki/ems_frontend.git
cd ems_frontend
npm install
~~~

### Configure the API base URL

Create .env.local in the project root:

~~~dotenv
VITE_API_URL=http://localhost:8080
~~~

When using the local EMS Gateway instead, set VITE_API_URL to http://localhost:9000.

The Axios client defaults to the current origin when VITE_API_URL is not set. Restart Vite after changing environment variables. Only expose non-secret configuration through VITE_ variables because Vite embeds them in the client bundle.

### Run locally

~~~bash
npm run dev
~~~

Vite prints the local URL, normally http://localhost:5173.

## Application routes

| Route | Allowed roles |
| --- | --- |
| /login | Public |
| /dashboard, /employees, /departments | Admin, HR manager |
| /leave, /payroll, /announcements, /users | Admin, HR manager |
| /employee/dashboard | Employee, admin, HR manager |
| /employee/profile, /employee/leave | Employee, admin, HR manager |
| /employee/attendance, /employee/payroll | Employee, admin, HR manager |
| /employee/notifications, /employee/change-password | Employee, admin, HR manager |

Frontend route guards improve navigation and user experience; the backend must independently authorize every protected operation.

## Backend integration

Feature API modules live under src/api/. The shared Axios client reads the access token from sessionStorage, attaches it as a bearer token, handles authentication failures, and displays request errors through toast notifications.

Keep endpoint paths and TypeScript request/response types aligned with the backend API contract.

## Quality checks

~~~bash
npm run typecheck
npm run lint
npm test
npm run build
~~~

Use npm run test:watch for interactive test development.

## Project structure

~~~text
src/
├── api/          # HTTP client and feature API modules
├── components/   # Shared components and route guards
├── layouts/      # Staff and employee layouts
├── pages/
│   ├── staff/    # HR and administration pages
│   └── employee/ # Employee self-service pages
├── store/        # Zustand stores
├── test/         # Test setup and helpers
├── types/        # API and domain types
├── App.tsx       # Route definitions
└── main.tsx      # Application bootstrap
~~~

## Related repositories

- [EMS Backend](https://github.com/robinmwaniki/employment-management-system)
- [EMS Gateway](https://github.com/robinmwaniki/ems-gateway)

## License

No license file is currently declared. Unless a license is added, standard copyright restrictions apply.

## Maintainer

**Robin Mwaniki** · [GitHub](https://github.com/robinmwaniki)

## Privacy-safe error monitoring

The frontend uses the official `@sentry/react` SDK when `VITE_SENTRY_DSN` is configured. If the DSN is empty or absent, monitoring is not initialized and the application runs normally.

Configure these non-secret Vite values in the deployment environment:

~~~dotenv
VITE_SENTRY_DSN=https://public-key@example.ingest.sentry.io/project-id
VITE_SENTRY_ENVIRONMENT=production
~~~

The DSN is a public ingestion identifier, not an authentication secret. Never put a Sentry auth token, API token, or other private credential in a `VITE_` variable.

### Privacy controls

- The client does not set a Sentry user identity; request objects, user context, custom tags, extra context, structured log parameters, and breadcrumbs are removed before an event is sent.
- Error messages and exception values are scrubbed for email addresses, Kenyan phone numbers, currency amounts, numeric identifiers, bearer/basic credentials, JWTs, and sensitive key/value fields such as passwords, employee IDs, payroll, salary, and leave details.
- Stack-frame local variables and code context are removed; sensitive values in frame paths are redacted.
- Transaction names are restricted to known application routes; unknown paths are replaced with a generic route label.
- Tracing, profiling, and Session Replay are disabled by default.
- Error-boundary fallback UI does not display exception messages or employee data.

### Source maps

The `.github/workflows/sentry-sourcemaps.yml` workflow validates both build modes on pull requests. It creates hidden source maps in a separate build, injects Sentry debug IDs, and uploads them to the configured Sentry project after pushes to `Develop` or `main`. Hidden maps are generated only in this upload job; the normal Render build does not emit or publish source-map files.

Add these GitHub Actions secrets to enable uploads:

- `SENTRY_AUTH_TOKEN`: Sentry token with the required CI/source-map upload scope.
- `SENTRY_ORG`: Sentry organization slug.
- `SENTRY_PROJECT`: Sentry frontend project slug.
- `VITE_SENTRY_DSN`: the public DSN for the same Sentry project used by the frontend.

If any of these values is absent, the upload job skips with a notice; normal CI and deployment remain unaffected. The auth token is used only by GitHub Actions and is never exposed to the browser bundle. The DSN is a public ingestion identifier, but is stored as an Actions secret so the validation and upload builds use the configured project.

The Sentry release identifier is the Git commit SHA. Vite reads Render's `RENDER_GIT_COMMIT` during the Render build, and the upload workflow uses `github.sha`, so both builds associate events and source maps with the same commit release.

### Verification

After adding the four secrets, verify that the workflow uploads source maps for the same commit as the Render deployment. Then use a controlled error in a test Sentry project and confirm the event is received with no user data, request payloads, tokens, or breadcrumbs.

## Branch and release workflow

The repository uses a case-sensitive promotion path:

`feature/<short-description>` → `Develop` → `main`

- Open feature pull requests against `Develop`; do not push directly to protected branches.
- A feature PR must pass dependency installation, tests, TypeScript checks, lint, production build, branch-flow validation, dependency audit, and lockfile review before merging.
- Promote `Develop` to `main` only through a dedicated pull request after release-specific integrations and deployment configuration have been verified.
- Preserve the exact branch capitalization: `Develop` is not the same branch name as `develop`.

## Production deployment

The active frontend hosting service is a Render static site. It currently builds from the case-sensitive `Develop` branch using `npm ci && npm run build` and publishes the `dist` directory. Render performs the deployment when the configured branch receives a new commit; no Vercel production deployment is part of the active hosting path.

Configure these non-secret build environment values in the Render dashboard:

- `VITE_API_URL`: the currently approved EMS backend API origin.
- `VITE_SENTRY_DSN`: public DSN for the dedicated Sentry project.
- `VITE_SENTRY_ENVIRONMENT`: optional environment label.

Do not set `VITE_DEMO_MODE=true` on the normal production frontend. The isolated demo must use a separately configured frontend service and its own demo API origin. Keep private Sentry source-map upload credentials in GitHub Actions secrets only; never expose them through `VITE_` variables.

Render provides `RENDER_GIT_COMMIT` at build time. Vite uses this value as the Sentry release when `VITE_APP_RELEASE` is not explicitly supplied. The GitHub source-map workflow uses the same commit SHA.

The backend currently deploys separately from its `master` branch. Verify the Render service's configured branch and build settings in the Render dashboard before changing branch strategy or promoting a release.

## Isolated public demo

The public demo is a separate, read-only deployment. It must use a dedicated backend/gateway and a separate database containing synthetic records only. Do not point the demo build at the production API or production database.

For the demo frontend build, set:

~~~dotenv
VITE_DEMO_MODE=true
VITE_DEMO_API_URL=https://your-dedicated-demo-api.example.com
~~~

`VITE_DEMO_API_URL` must be an absolute HTTP(S) origin. If it is missing or invalid, demo login is disabled and the frontend deliberately does not fall back to `VITE_API_URL`. The role selector requests a short-lived demo token from `POST /api/demo/login?role=ADMIN|HR_MANAGER|EMPLOYEE`; no demo passwords or tokens are bundled in the frontend.

For normal production builds, leave `VITE_DEMO_MODE` unset or set it to `false`. The existing `VITE_API_URL` behavior and regular username/password sign-in remain unchanged. Do not enable demo mode on the production frontend service.

The demo backend must independently enforce read-only access, use its own JWT secret, apply rate limits, and allow CORS only from the demo frontend origin. Frontend restrictions are defense in depth, not a replacement for backend authorization.

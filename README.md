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
VITE_APP_RELEASE=your-release-id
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

The normal Render production build does not emit or publish source-map files. The dedicated `.github/workflows/sentry-sourcemaps.yml` workflow validates both build modes: normal public assets must contain no source maps or source-map references, while a separate hidden-source-map build is used for private upload.

To enable uploads, configure these GitHub Actions secrets: `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`, and `VITE_SENTRY_DSN`. If any value is absent, the upload job safely skips; build validation still runs. The auth token is used only in GitHub Actions and is never exposed to the browser bundle. The DSN is a public ingestion identifier, not an authentication secret.

### Verification

Set `VITE_SENTRY_DSN` to a test project's DSN, deploy, and trigger a controlled error in a non-production test environment. Confirm the event appears in Sentry without user data, request payloads, tokens, or breadcrumbs.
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
- `VITE_SENTRY_DSN`: optional public DSN for the dedicated Sentry project.
- `VITE_SENTRY_ENVIRONMENT`: optional environment label.
- `VITE_APP_RELEASE`: optional release identifier.

Keep private Sentry source-map upload credentials in GitHub Actions secrets only; never expose them through `VITE_` variables.

The backend currently deploys separately from its `master` branch. Verify the Render service's configured branch and build settings in the Render dashboard before changing branch strategy or promoting a release.


## Client branding

The current client-facing application is branded for **Data Integrated**. The approved Data Integrated wordmark is used on the sign-in experience and shared staff and employee navigation. Keep the client name and logo consistent across future screens, notifications, and generated documents; do not restore generic demo branding.


## Production Docker deployment

The repository includes a multi-stage `Dockerfile`:

- A pinned Node.js build image installs dependencies with `npm ci` and creates the Vite production bundle.
- A small Nginx runtime serves only `dist`; the image runs as the unprivileged `nginx` user on port `8080`.
- React Router paths fall back to `index.html`. Content-hashed files under `/assets/` receive immutable caching; the HTML entry point is revalidated.
- `/healthz` returns HTTP 200 for container and platform health checks.
- Public source maps are disabled and the Docker build fails if any `.map` file is emitted.

Build and run locally:

```bash
docker build \
  --build-arg VITE_API_URL=https://your-ems-api.example.com \
  --tag ems-frontend:local .

docker run --rm --publish 8080:8080 ems-frontend:local
```

Open `http://localhost:8080`. Replace the API URL with the reachable backend or gateway origin. The API URL, Sentry DSN, Sentry environment and release identifier are public Vite build-time settings and are embedded in the browser bundle. Never pass passwords, signing keys, database URLs, Sentry auth tokens or other private credentials as build arguments or `VITE_` variables.

For a hosted deployment, build the image with the public API origin configured for that environment and expose container port `8080`. Configure TLS at the platform ingress/load balancer. The container does not require a writable persistent volume because the frontend serves immutable static assets only.


## Production container

The production image builds the Vite application in a pinned Node.js build stage and serves the static output with Nginx as the unprivileged `nginx` user on port `8080`. Client-side routes fall back to `index.html`; fingerprinted assets receive immutable caching, while the HTML entry point is revalidated. The `/healthz` endpoint returns `ok`.

Build and run:

```bash
docker build --build-arg VITE_API_URL=https://your-ems-api.example.com -t ems-frontend .
docker run --rm -p 8080:8080 ems-frontend
```

Open `http://localhost:8080`. Configure `VITE_API_URL` at image-build time because Vite embeds public environment variables in the client bundle. Only non-secret values may use the `VITE_` prefix; never pass credentials or private API keys as build arguments. The default build does not publish source maps.

The repository CI workflow builds the image, checks that the runtime user is non-root, and smoke-tests the health endpoint, root page, nested SPA route, configured API URL and absence of public source maps.

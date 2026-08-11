# Nexa Task Management

Nexa is a full-stack task workspace built for the AbleSpace fresher technical assessment. It pairs a responsive Next.js App Router interface with a validated NestJS API, a portable file-backed database, persistent guest sessions, and four durable visual themes.

![Nexa desktop task board](docs/images/task-dashboard-desktop.png)

## Product highlights

- One-click guest login with a signed seven-day JWT session
- Board and list views with search and priority filtering
- Create, view, edit, move, complete, and delete task flows
- Backlog, in-progress, review, and completed workflow states
- Paper, Lavender, Sage, and Midnight themes persisted in local storage
- Responsive desktop, tablet, and mobile layouts
- Keyboard focus states, semantic labels, reduced-motion handling, and touch-friendly controls
- NestJS DTO validation, guarded routes, structured errors, and reusable shared contracts
- File-backed SQL.js database with deterministic seed data and no native database setup

![Nexa mobile task board](docs/images/task-dashboard-mobile.png)

## Architecture

```mermaid
flowchart LR
  Browser["Next.js App Router"] -->|"JSON over HTTP"| API["NestJS API"]
  API --> Auth["Guest JWT guard"]
  API --> Tasks["Validated task service"]
  Tasks --> ORM["TypeORM"]
  ORM --> DB["SQL.js file database"]
  Contracts["Shared TypeScript contracts"] --> Browser
  Contracts --> API
```

The monorepo keeps frontend, backend, and shared domain types independently buildable while exposing one root workflow for development and production.

```text
apps/
  api/          NestJS authentication, task APIs, validation, persistence, tests
  web/          Next.js App Router UI, themes, responsive components, API client
packages/
  contracts/    Shared task, session, status, priority, and label types
docs/           Part 2 submission and assessment screenshots
scripts/        Cross-platform workspace launcher and reproducible QA utilities
```

## Run locally

Prerequisites:

- Node.js 20.11 or newer
- npm 10 or newer

Install and start both applications:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API runs at `http://localhost:4000/api`.

The checked-in defaults work without environment files. For custom values, copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env.local`, then update:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

```dotenv
PORT=4000
JWT_SECRET=replace-with-a-long-random-value
DATABASE_PATH=./data/tasks.sqlite
CORS_ORIGIN=http://localhost:3000
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Build shared contracts and start web and API watch servers |
| `npm run check` | Run TypeScript checks across contracts, API, and web |
| `npm test` | Run the NestJS service tests |
| `npm run build` | Create production builds for all workspaces |
| `npm start` | Start both production builds |

## API

All task routes require the bearer token returned by guest login.

| Method | Route | Behavior |
| --- | --- | --- |
| `POST` | `/api/auth/guest` | Create a guest user and signed access token |
| `GET` | `/api/tasks` | List tasks ordered by workflow position |
| `POST` | `/api/tasks` | Create a validated task |
| `PATCH` | `/api/tasks/:id` | Update allowed task fields |
| `PATCH` | `/api/tasks/:id/move` | Move and reorder a task |
| `DELETE` | `/api/tasks/:id` | Delete a task and return `204` |

Validation rejects unknown fields and enforces title length, descriptions, ISO dates, statuses, priorities, and labels. The guest token and user profile are stored locally so a refresh returns the user to the same workspace.

## Design implementation

The primary desktop composition follows the supplied Figma board: a persistent workspace sidebar, quiet top toolbar, high-contrast primary actions, restrained neutral surfaces, progress summary, view controls, and four compact task columns. The interface uses locally bundled Inter and Phosphor icons so production builds do not depend on remote font or icon requests.

Intentional implementation decisions:

- The board remains horizontally scrollable on narrow screens to preserve card hierarchy and workflow context.
- SQL.js is used through TypeORM to make local review work without native compilation. The service layer can move to PostgreSQL by changing the TypeORM driver and environment configuration.
- Realistic seeded tasks and complete loading, error, empty, and optimistic interaction states are included to make the core workflow reviewable immediately.
- The Nexa name and task content are product-ready replacements for generic placeholder copy; the layout, hierarchy, spacing system, and theme behavior remain aligned to the design reference.

## Part 2 submission

The product-understanding document separates screenshot-supported observations from reasonable post-click inferences, explains the likely Take Data workflow, prioritizes UX improvements, and defines validation metrics.

[Open the Part 2 Word document](docs/AbleSpace-Take-Data-Product-Understanding.docx)

## Verification

The final production build passed:

- TypeScript checks across all workspaces
- NestJS service tests
- Next.js and NestJS production builds
- Guest authentication plus API create, move, and delete smoke tests
- Desktop and mobile browser checks with zero console errors
- Board/list switching, task form opening, and persistent theme switching
- Production dependency audit with zero known runtime vulnerabilities
- Four-page Word render inspection and document accessibility audit with zero findings

Detailed visual evidence is recorded in [design-qa.md](design-qa.md).

## Deployment

Build with `npm run build` and run with `npm start` on any Node.js host. Set `NEXT_PUBLIC_API_URL` to the public API URL and `CORS_ORIGIN` to the public web origin before building the frontend. A hosted API must use persistent storage for `DATABASE_PATH`; for example, mount a disk and set the path to `/var/data/tasks.sqlite`.

For a larger production deployment, switch the TypeORM configuration to PostgreSQL, provide the database URL as a secret, disable schema synchronization in favor of migrations, rotate `JWT_SECRET`, and restrict CORS to the deployed frontend origin.

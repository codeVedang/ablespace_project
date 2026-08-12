# Nexa Task Management

Nexa is a full-stack task workspace built for the AbleSpace fresher technical assessment. It pairs a responsive Next.js App Router interface with a validated NestJS API, MongoDB persistence, guest sessions, and four durable visual themes.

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
- MongoDB persistence through Mongoose with deterministic first-run seed data

![Nexa mobile task board](docs/images/task-dashboard-mobile.png)

## Architecture

```mermaid
flowchart LR
  Browser["Next.js App Router"] -->|"JSON over HTTP"| API["NestJS API"]
  API --> Auth["Guest JWT guard"]
  API --> Tasks["Validated task service"]
  Tasks --> ODM["Mongoose schemas"]
  ODM --> DB["MongoDB or Atlas"]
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
- A MongoDB Atlas cluster or a local MongoDB server

Install and start both applications:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API runs at `http://localhost:4000/api`.

The API defaults to `mongodb://127.0.0.1:27017/nexa_tasks` for local development. To use MongoDB Atlas, copy `apps/api/.env.example` to `apps/api/.env`. Copy `apps/web/.env.example` to `apps/web/.env.local` only when the API URL differs from the default.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

```dotenv
PORT=4000
JWT_SECRET=replace-with-a-long-random-value
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nexa_tasks?retryWrites=true&w=majority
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
- Mongoose provides validated task schemas, timestamps, and workflow indexes while supporting both local MongoDB and MongoDB Atlas through one connection string.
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

The recommended deployment is the Next.js frontend on Vercel, the NestJS API on Render, and MongoDB Atlas for persistence.

1. Push the repository to GitHub.
2. Create a Render Blueprint from the repository. `render.yaml` builds and starts the API from the monorepo root. Enter `MONGODB_URI` and set `CORS_ORIGIN` to the Vercel URL after step 3; until then the API can deploy with the placeholder `https://example.com`.
3. In Vercel, import the same repository, set Root Directory to `apps/web`, and keep the detected Next.js build settings. Add `NEXT_PUBLIC_API_URL=https://your-api.onrender.com/api` for Production and Preview.
4. Redeploy Vercel, copy its production URL, change Render's `CORS_ORIGIN` to that exact origin without a trailing slash, and redeploy Render.
5. Verify `https://your-api.onrender.com/api/health`, guest login, and task creation from the deployed frontend.

If Vercel cannot resolve the shared workspace package, enable source files outside the Root Directory in the project's Root Directory settings. Store `MONGODB_URI` and `JWT_SECRET` as platform secrets rather than committing them. The public API health check is available at `/api/health`.

For MongoDB Atlas, create a database user, allow the API host in Network Access, and use the Atlas driver connection string. Rotate `JWT_SECRET` and restrict CORS to the deployed frontend origin before submission.

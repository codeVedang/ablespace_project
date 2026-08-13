# Nexa Task Management

I built Nexa as my submission for the AbleSpace Full Stack Developer assessment. It is a responsive task management workspace with guest login, a complete task workflow, four persistent themes, and a NestJS API backed by MongoDB.

## Live project

- [Open the deployed application](https://vedang-ablespace.vercel.app/)
- [Check the production API](https://nexa-task-api.onrender.com/api/health)
- [View the source code](https://github.com/codeVedang/ablespace_project)

![Desktop task board](docs/images/task-dashboard-desktop.png)

## Features

- Guest login with a signed seven-day JWT session
- Board and list views
- Search and priority filters
- Create, edit, move, complete, and delete tasks
- Backlog, in-progress, review, and completed columns
- Paper, Lavender, Sage, and Midnight themes
- Theme and guest-session persistence across refreshes
- Responsive layouts for desktop, tablet, and mobile
- Keyboard focus states, reduced-motion support, and accessible labels
- DTO validation and protected task routes

![Mobile task board](docs/images/task-dashboard-mobile.png)

## Tech stack

- Next.js with the App Router
- React and TypeScript
- Tailwind CSS
- NestJS
- MongoDB and Mongoose
- JWT authentication
- Jest
- npm workspaces

## Project structure

```text
apps/
  api/          NestJS API, authentication, validation, MongoDB schemas, tests
  web/          Next.js interface, themes, components, and API client
packages/
  contracts/    Types shared by the frontend and backend
docs/           Part 2 document and screenshots
scripts/        Workspace development and production runner
```

I kept the frontend, backend, and shared contracts in one monorepo so changes to task types stay consistent across the application.

## Running locally

You will need Node.js 22, npm 10 or newer, and either MongoDB Atlas or a local MongoDB server.

```bash
npm ci
npm run dev
```

The frontend runs at `http://localhost:3000` and the API runs at `http://localhost:4000/api`.

Copy the environment templates before starting:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

API environment variables:

```dotenv
PORT=4000
JWT_SECRET=replace-with-a-long-random-value
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nexa_tasks?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost:3000
```

Frontend environment variable:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

The API falls back to `mongodb://127.0.0.1:27017/nexa_tasks` when `MONGODB_URI` is not set.

## Available commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the frontend and API in development mode |
| `npm run check` | Runs TypeScript checks for every workspace |
| `npm test` | Runs the API tests |
| `npm run build` | Builds the contracts, API, and frontend |
| `npm start` | Starts both production builds |

## API routes

Task routes require the bearer token returned by guest login.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Checks API and database health |
| `POST` | `/api/auth/guest` | Creates a guest session |
| `GET` | `/api/tasks` | Returns tasks in workflow order |
| `POST` | `/api/tasks` | Creates a task |
| `PATCH` | `/api/tasks/:id` | Updates a task |
| `PATCH` | `/api/tasks/:id/move` | Moves and reorders a task |
| `DELETE` | `/api/tasks/:id` | Deletes a task |

Unknown request fields are rejected. Task titles, descriptions, dates, statuses, priorities, and labels are validated before they reach the service layer.

## Design decisions

I followed the supplied Figma layout for the sidebar, toolbar, task columns, cards, spacing, and theme behavior. On smaller screens I kept the board horizontally scrollable because it preserves the relationship between tasks and workflow columns better than stacking every column into one long page.

I used shared TypeScript contracts instead of duplicating task types. Mongoose handles task validation, timestamps, and workflow indexes. Seed tasks are added only when the collection is empty, which makes the first review straightforward without overwriting existing data.

The interface also includes loading, empty, error, form-validation, and optimistic interaction states instead of only implementing the ideal path.

## Part 2: Product understanding

My Take Data workflow walkthrough includes screenshot-supported observations, expected post-click behavior, UX improvement ideas, and ways I would measure those improvements.

[Read the Part 2 submission](docs/AbleSpace-Take-Data-Product-Understanding.docx)

## Verification

Before submission I checked:

- TypeScript across all workspaces
- API service tests
- Next.js and NestJS production builds
- Guest login and task CRUD flows
- Board and list views
- Desktop and mobile layouts
- Theme persistence
- Browser console errors
- Production dependency vulnerabilities

Additional visual QA notes are available in [design-qa.md](design-qa.md).

## Deployment

I configured the project for a Vercel frontend, Render API, and MongoDB Atlas database.

1. Create a Render Blueprint from this repository. Render reads `render.yaml` automatically.
2. Add `MONGODB_URI` and `CORS_ORIGIN` in Render.
3. Import the repository into Vercel and set the Root Directory to `apps/web`.
4. Add `NEXT_PUBLIC_API_URL=https://nexa-task-api.onrender.com/api` in Vercel.
5. Set Render's `CORS_ORIGIN=https://vedang-ablespace.vercel.app` and redeploy the API.
6. Verify `/api/health`, guest login, and task creation on the live deployment.

If Vercel cannot resolve the shared workspace, enable source files outside the Root Directory in its project settings. Secrets belong in the Vercel and Render dashboards and should never be committed.

Built by Vedang.

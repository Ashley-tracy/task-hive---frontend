# TaskHive: Frontend

Frontend for TaskHive, a personal task manager, built with React, Vite, React Router and Tailwind CSS.
The API lives in [task-hive-backend](https://github.com/Ashley-tracy/task-hive-backend).

## Features
- Register and log in with email and password, or with Google
- Protected routes; the token is kept in `localStorage` and a rejected or expired token logs the user out
- Dashboard with task counts and recent tasks
- Task list with search, status and priority filters
- Create, edit and delete tasks, with validation and error messages
- Responsive layout for mobile, tablet and desktop

## Tech stack
React 19 · Vite · React Router v7 · Tailwind CSS v4 · Vitest + React Testing Library · ESLint

## Getting started
```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:5173
```

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL, no trailing slash (`http://localhost:8000` locally) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID. Leave empty to hide Google sign-in |

`.env` is not committed. Vite bakes these values into the build, so after changing them on a host you must redeploy.

## Scripts
`npm run dev` · `npm run build` · `npm run preview` · `npm run lint` · `npm test` · `npm run test:coverage`

## Deploying to Vercel
1. Import the repo in Vercel. Framework preset **Vite**, build command `npm run build`, output directory `dist` (all detected automatically).
2. Add the two environment variables above (Production and Preview), pointing `VITE_API_URL` at the deployed backend.
3. Deploy. `vercel.json` rewrites every path to `index.html`, so refreshing on `/tasks` works.
4. In the backend, add the Vercel URL to `CORS_ORIGINS`. In Google Cloud Console, add it to the OAuth client's *Authorized JavaScript origins*.

## Troubleshooting
| Symptom | Likely cause |
|---|---|
| "The API address is not configured" | `VITE_API_URL` missing on Vercel; add it and redeploy |
| "Cannot reach the server" | Backend is stopped or waking up, or the Vercel URL is missing from the backend's `CORS_ORIGINS` (check the browser Network tab) |
| Google button missing | `VITE_GOOGLE_CLIENT_ID` is empty |
| Google sign-in fails | The site's URL is not in the OAuth client's authorized JavaScript origins |

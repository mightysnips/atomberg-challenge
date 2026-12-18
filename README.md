# AtomQuest Pro

An internal goal-tracking and performance dashboard built with **Next.js**. Employees set and track goals, earn achievements, and see analytics. Reports can be previewed and exported as PDF.

## Features

- **Goals:** create, edit and track goals with progress cards and a goal modal.
- **Analytics dashboard:** charts summarising progress across goals.
- **Achievements:** an achievement tracker that rewards milestones (with confetti).
- **Notifications panel** for updates.
- **PDF export:** preview and export reports.
- **Role-based login** with NextAuth.js.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Auth | NextAuth.js (credentials provider) |
| Data | Prisma ORM with PostgreSQL |
| UI | Tailwind CSS, Framer Motion, Lucide icons |

## Getting started

1. Install dependencies and set environment variables (for example `DATABASE_URL` and `NEXTAUTH_SECRET`).
2. Apply the database schema:

```bash
npm install
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Security note

Demo accounts are defined in the credentials provider in `app/api/auth/[...nextauth]/route.ts`. They are for demonstration only. Before any real use, move users and passwords into the database and hash them with `bcrypt`.

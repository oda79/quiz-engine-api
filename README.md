# Quiz Engine API

Backend API for a quiz engine built with Node.js, TypeScript, Express, and SQLite.

This project was implemented as a test assignment and supports:
- User registration and login with JWT authentication
- Role-based access (`admin`, `user`)
- Admin quiz management (create, update, delete, add questions)
- User quiz attempts and result tracking
- Quiz history per user

## Tech Stack
- Node.js
- TypeScript
- Express
- SQLite (`better-sqlite3`)
- Zod validation
- JWT auth (`jsonwebtoken`)

## Project Structure

```text
src/
  modules/
    auth/       # registration/login
    quizzes/    # admin quiz management + listing
    attempts/   # quiz taking + submissions + history
  shared/
    db/         # connection + migrations
    middleware/ # auth, roles, validation, errors
    errors/
    schemas/
  app.ts
  routes.ts
  server.ts
```

## Requirements
- Node.js 20+ recommended
- npm

## Setup
1. Install dependencies:
```bash
npm install
```

2. Create environment file (or copy from example):
```bash
cp .env.example .env
```

3. Configure environment variables:
```env
PORT=3000
JWT_SECRET=replace_with_secure_secret
DB_PATH=data/quiz-engine.db
```

4. Run in development mode:
```bash
npm run dev
```

The app will start on `http://localhost:3000` by default.

## Build and Run
Build TypeScript:
```bash
npm run build
```

Run production build:
```bash
npm start
```

## Database and Migrations
- SQLite is used as persistent storage.
- Migrations are executed automatically on startup (`runMigrations()`).
- Default DB file: `data/quiz-engine.db`.

## Authentication and Roles
- Authentication is token-based (Bearer JWT).
- Include header:
```http
Authorization: Bearer <token>
```
- Roles:
  - `admin`: manages quizzes and questions
  - `user`: starts attempts, submits answers, views own history

## API Endpoints
Base path: `/api`

Health:
- `GET /health`

Auth:
- `POST /auth/register`
- `POST /auth/login`

Quizzes:
- `GET /quizzes` (authenticated)
- `POST /quizzes` (admin)
- `PATCH /quizzes/:id` (admin)
- `DELETE /quizzes/:id` (admin)
- `POST /quizzes/:id/questions` (admin)

Quiz attempts:
- `POST /quiz-attempts` (user)
- `POST /quiz-attempts/:id/submit` (user)
- `GET /quiz-attempts/history` (user)

## Example Flow
1. Register/login as admin.
2. Create a quiz.
3. Add questions to the quiz.
4. Register/login as user.
5. Start an attempt.
6. Submit answers.
7. Check history.

## Testing
Run tests:
```bash
npm test
```

Current state: test framework is configured (Jest), but no test files are included yet.

## Notes and Potential Improvements
Given more time, the following improvements are recommended:
- Add comprehensive integration tests for auth, quiz CRUD, and attempts.
- Add Swagger/OpenAPI documentation.
- Enforce secure JWT configuration (no development fallback secret in production).
- Add pagination/filtering for quiz and history endpoints.
- Implement quiz time-limit enforcement and attempt expiration handling.
- Add attempt-level answer details endpoint (without exposing correct answers before submission).
- Improve audit fields (`updated_at` triggers) and soft-delete strategy if needed.
- Add Docker support and CI workflow.

## Assignment Alignment
Implemented core requirements:
- Admin/user roles
- Quiz management for admins
- Taking quizzes as users
- Scoring and answer correctness in submission response
- Result tracking and history

Partially implemented / pending bonus:
- Time limit exists in data model but is not enforced yet
- Retakes are supported by separate attempts
- Swagger documentation is not yet added
- Test coverage not yet added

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
- Default seeded admin:
  - `email`: `admin@quiz-engine.com`
  - `password`: `123456`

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

OpenAPI/Swagger:
- `GET /api/docs` (Swagger UI)
- Open docs at: `http://localhost:3000/api/docs`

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
1. Login as seeded admin (`admin@quiz-engine.com` / `123456`), or create another admin record directly in the database after migration.
2. Create a quiz.
3. Add questions to the quiz.
4. Register/login as user.
5. Start an attempt.
6. Submit answers.
7. Check history.

## Testing
Run tests:
```bash
npm test -- --runInBand
```

Coverage report:
```bash
npm test -- --runInBand --coverage
```

## Assignment Alignment
Implemented core requirements:
- Admin/user roles
- Quiz management for admins
- Taking quizzes as users
- Scoring and answer correctness in submission response
- Result tracking and history
- Swagger/OpenAPI documentation endpoint (`/api/docs`)
- Automated tests (unit + integration)

Partially implemented / pending bonus:
- Time limit exists in data model but is not enforced yet
- Retakes are supported via multiple attempts per user per quiz
- OpenAPI can be expanded with richer examples and stricter reusable schemas

## Notes and Potential Improvements
Given more time, the following improvements are recommended:
- Expand test coverage with additional edge cases, negative-path scenarios, and API contract tests.
- Add pagination/filtering for quiz and history endpoints.
- Implement quiz time-limit enforcement and automatic attempt expiration handling.
- Add attempt review endpoint(s) with safe answer visibility rules.
- Add refresh-token flow for long-lived sessions.
- Add JWT secret rotation using key identifiers.
- Improve audit behavior (`updated_at` auto-update triggers) and evaluate soft-delete strategy if needed.
- Add Docker support and CI workflow with lint/build/test gates.

# React App

React application with Jeera + Jeera Report and a simple Node/Express PostgreSQL backend.

## Frontend Setup

1. Install dependencies: `npm install`
2. Run the frontend development server: `npm run dev`
3. Build for production: `npm run build`

## Backend Setup

1. Navigate to `server` and install dependencies:
   - `cd server`
   - `npm install`
2. Copy `.env.example` to `.env` and update `DATABASE_URL`, e.g.:
   - `DATABASE_URL=postgresql://postgres:password@localhost:5432/reactvs`
   - `PORT=4000`
3. Start backend:
   - `npm run dev`
4. Backend API endpoints:
   - `GET /tasks`
   - `POST /tasks`
   - `PUT /tasks/:id`
   - `DELETE /tasks/:id`

## PostgreSQL Table

Run the following in your Postgres DB (the backend creates it automatically if missing):

```sql
CREATE TABLE IF NOT EXISTS jeera_tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  day DATE NOT NULL,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  assigned_by TEXT,
  in_progress_reason TEXT,
  finish_type TEXT
);
```

## Run Full App

1. Start backend in one terminal: `cd server && npm run dev`
2. Start frontend in another: `npm run dev`
3. Open `http://localhost:8001` (or prompted port)

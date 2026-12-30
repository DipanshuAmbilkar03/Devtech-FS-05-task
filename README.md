# Attendance & Leave Management System

Tech: React, Node, Express, MySQL

## Run

Start MySQL and create database:

```sql
CREATE DATABASE attendance_db;
```

Or import `backend/database.sql`.

Backend:

```bash
cd backend
copy .env.example to .env and set DB password
npm install
npm start
```

Backend runs on http://localhost:5000 and creates tables automatically.

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Test Flow

1. Register one admin and one employee.
2. Login as employee, Check In, Check Out, Apply Leave.
3. Login as admin, Approve or Reject leave.
4. Use date filter and monthly report to see attendance percentage.

## API

- POST /auth/register
- POST /auth/login
- GET /auth/users (admin)
- POST /attendance/check-in
- POST /attendance/check-out
- GET /attendance/my?from=2026-01-01&to=2026-01-31
- GET /attendance/all?from=&to=&userId= (admin)
- GET /attendance/report?month=1&year=2026&userId=
- POST /leave/apply
- GET /leave/my
- GET /leave/all (admin)
- PUT /leave/:id (admin) body: { "status": "approved" }

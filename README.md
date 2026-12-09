# Academic Progress Management System

A React and Express application for managing university courses, student progress, advising, and course feedback.

## Features

- **Students:** manage course registration, view academic progress, and submit advising-session and course reviews.
- **Advisors:** view assigned students, monitor at-risk courses, and manage advising review plans.
- **Instructors:** create, update, and remove courses.

## Technology

- Frontend: React, React Router, Create React App
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Project layout

```text
Academy_Progress-main/   React frontend
backend/                 Express API and Mongoose models
```

## Requirements

- Node.js and npm
- A MongoDB local instance or MongoDB Atlas database

## Setup and run

### 1. Configure and run the backend

```powershell
cd backend
npm install
```

Create `backend/.env`:

```dotenv
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/academic_progress
```

Use your own MongoDB connection string if needed. Keep credentials private and do not commit `.env`.

Start the API:

```powershell
npm run dev
```

The API listens on `http://localhost:5001`.

### 2. Run the frontend

In a second terminal:

```powershell
cd Academy_Progress-main
npm install
npm start
```

The frontend opens at `http://localhost:3000` and calls the API at `http://localhost:5001`.

## Useful commands

Run these from `Academy_Progress-main`:

```powershell
npm test -- --watchAll=false
npm run build
```

Run these from `backend`:

```powershell
npm start
npm run dev
```

## MongoDB collections

- `users`: application user accounts and academic records.
- `courses`: course catalog. Course reviews are stored separately.
- `course-reviews`: course ratings and feedback, associated with students and courses by university ID and course code.
- `adviser-reviews`: advising-session reviews.
- `main-users`: auxiliary account collection; the current API continues to use `users` for login and registration.

For a database that still has embedded course reviews, run the migration from `backend`:

```powershell
node models/migrateCourseReviews.js
```

This copies legacy course reviews into `course-reviews` and removes the old embedded `reviews` field from course documents.

## Security note

This project is intended for coursework and local demonstrations. Passwords are currently stored and compared as plain text; do not use real credentials or expose the app publicly.

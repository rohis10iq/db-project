# Career Counseling Platform (DB Lab)

## Project Info

- Group Number: 8
- Group Members: Rohail Iqbal (22P-9224), Afeen Ali (22P-0504)
- Project Title: Career Counseling Platform
- Short Description: A simple, explainable database project that simulates career counseling for CS/IT students using a fixed question bank and rule-based scoring.
- GitHub Repository: https://github.com/rohis10iq/db-project.git

## Technologies Used

- React + Tailwind CSS (frontend)
- Node.js + Express (backend)
- SQLite (database)

## Installation and Run Steps

### 1) Backend

```bash
cd backend
npm install
npm start
```

Backend runs at `http://localhost:3001`.
Database file is created at `backend/data/career.db`.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

This is a simple, explainable database project that simulates career counseling for CS/IT students. It uses a fixed question bank (24 questions) and maps answers to a limited set of career fields. The purpose is to demonstrate database design, CRUD operations, and basic query logic without advanced AI.

## 1) Project Goals

- Practice DB design using an ERD and normalized tables.
- Store users, profiles, test attempts, and recommendations.
- Show how data is inserted, updated, and queried from a real SQL database.
- Keep the logic easy to explain in a viva.

## 2) Tech Stack (Why These)

- React + Tailwind CSS: simple UI with clean styling.
- Node.js + Express: minimal API layer.
- SQLite: easy local database (single file) for labs and demos.

## 3) Database Design (Tables + Purpose)

All tables are created automatically when the backend starts.

### users

- Stores login info.
- `email` is unique.
- `password_hash` stores a bcrypt hash (not plain text).

### profiles

- One-to-one with `users` using `user_id` (unique in this table).
- Stores `education`, `experience`, and `interests`.

### career_fields

- List of fixed CS/IT careers (Web, AI, ML, Data, Cybersecurity, etc.).

### questions

- The question bank (24 total).
- Questions are reused for every test.

### options

- Each question has 4 options.
- Each option maps to one `career_fields` row using `field_id`.
- `weight` is fixed to 1 for simplicity.

### attempts

- Each time a user takes a test, a new attempt row is created.

### attempt_answers

- Stores the chosen option for each question in an attempt.
- This is the bridge table between attempts and options.

### recommendations

- Stores the calculated best field for each attempt.
- Saves `confidence` as a decimal value.

## 4) How the Recommendation Works (Explainable Logic)

1. User starts a test.
2. Backend returns 8-12 random questions.
3. User selects one option per question.
4. Each option belongs to one career field.
5. We count how many options were selected for each field.
6. The top score becomes the recommendation.
7. Confidence = top_score / total_score.

There is no AI model, just a transparent scoring formula based on the database.

## 5) Backend API Endpoints

### Register

`POST /api/register`

Body:
```json
{
	"full_name": "Ali Khan",
	"email": "ali@example.com",
	"password": "password123"
}
```

### Login

`POST /api/login`

Body:
```json
{
	"email": "ali@example.com",
	"password": "password123"
}
```

### Get Profile

`GET /api/profile/:userId`

### Save Profile

`PUT /api/profile/:userId`

Body:
```json
{
	"education": "BSCS 5th semester",
	"experience": "Web projects, internships",
	"interests": "AI, Web, Cybersecurity"
}
```

### Fetch Random Questions

`GET /api/questions/random?count=10`

Returns 8-12 questions (count is clamped to that range).

### Submit Attempt + Get Recommendation

`POST /api/attempts`

Body:
```json
{
	"user_id": 1,
	"answers": [
		{ "question_id": 1, "option_id": 2 },
		{ "question_id": 2, "option_id": 7 }
	]
}
```

### Latest Recommendation

`GET /api/recommendation/latest/:userId`

### Recommendation History

`GET /api/recommendation/history/:userId`

## 6) Frontend Flow (User Journey)

1. Login/Register.
2. Update profile information.
3. Start a test (random questions).
4. Submit answers.
5. View recommendation + history.

Everything is stored in SQLite and fetched through the API.

## 7) Environment Variables

To change the API base URL in production:

- `VITE_API_URL` in the frontend build environment.

Example:
```
VITE_API_URL=https://your-backend.azurewebsites.net
```

## 8) Notes About Simulated AI

- There are no ML models.
- The “AI” is a simple rule-based scoring system.
- This makes the logic easy to explain and matches DB lab goals.

## 9) Deployment Notes

- Backend: Azure App Service (Node.js).
- Frontend: Azure Static Web Apps.
- After deploy, set `VITE_API_URL` to the backend URL.

## 10) Common Issues

- If `npm start` fails at root: run it inside `backend` or use `npm --prefix backend start`.
- If frontend cannot connect: confirm backend is running and `VITE_API_URL` is correct.
- If no questions appear: delete `backend/data/career.db` and restart backend to reseed.

## 11) Future Enhancements (Optional)

- Add admin screen for managing questions.
- Add weighted scoring for stronger preferences.
- Add dashboards for result analysis.

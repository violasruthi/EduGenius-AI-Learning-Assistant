# eduGenius — AI Learning Assistant (Full Stack)

A beginner-friendly capstone website with frontend, Node.js/Express backend, and a persistent SQLite database.

## Included functionality

- Student registration and login (passwords hashed with bcrypt; JWT authentication)
- Dashboard statistics loaded from the database
- Course catalogue seeded into SQLite
- AI Tutor demo endpoint with sample topic explanations
- Quiz results stored per student
- Notes: create, view and delete
- Study Planner: create, view, complete and delete tasks
- Responsive frontend for desktop and mobile

## Requirements

- Node.js 18 or later (LTS recommended)
- VS Code

## Run locally

1. Extract the ZIP.
2. Open the extracted `eduGenius-AI-Learning-Assistant-FullStack` folder in VS Code.
3. Open VS Code Terminal (**Terminal → New Terminal**).
4. Install dependencies:

   ```bash
   npm install
   ```

5. Optional: copy `.env.example` to `.env` and change `JWT_SECRET` to a long random value. On PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

6. Start the application:

   ```bash
   npm start
   ```

7. Open **http://localhost:3000** in your browser.
8. Create a student account on the sign-in page.

The SQLite database file is created automatically at `data/edugenius.db` on first start. You do not need to install or configure a separate database server.

## Folder structure

```text
eduGenius-AI-Learning-Assistant-FullStack/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data/                 # SQLite DB is created here at runtime
├── database.js           # Tables and starter course records
├── server.js             # Express API and authentication
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and database |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current student |
| GET | `/api/dashboard` | Student statistics |
| GET/POST | `/api/notes` | List or create notes |
| DELETE | `/api/notes/:id` | Delete a note |
| GET/POST | `/api/tasks` | List or create tasks |
| PATCH/DELETE | `/api/tasks/:id` | Complete or delete a task |
| GET | `/api/courses` | List courses |
| POST | `/api/quiz-results` | Save quiz result |
| GET | `/api/quiz-results` | View recent quiz results |
| POST | `/api/tutor` | Get demo tutor response |

Protected endpoints require `Authorization: Bearer <token>`.

## Database tables

- `users` — student account details and password hash
- `courses` — starter course catalogue
- `notes` — each student's notes
- `tasks` — study tasks, due dates and completion status
- `quiz_results` — quiz scores and subjects

## Important AI note

The AI Tutor is a **demo implementation** with a small built-in knowledge base. It does not connect to a live AI model. To make it a real AI tutor, integrate an AI provider from the backend `/api/tutor` route. Keep the provider API key in the server-side `.env` file; never put secret keys in `public/app.js`.

## Troubleshooting

- If port 3000 is busy, set `PORT=3001` in `.env` and restart; then open `http://localhost:3001`.
- If `npm install` fails while installing `better-sqlite3`, install the current Node.js LTS release and retry `npm install`.
- Do not open `public/index.html` directly as a file. Start the Node server and visit `http://localhost:3000`.
- The database persists in `data/edugenius.db`. Keep this file private and do not commit it to a public GitHub repository.

# EduGenius – AI Learning Assistant

EduGenius is a full-stack web-based learning assistant designed to help students organize their studies, manage learning activities, take quizzes, and access learning support through a tutor interface.

## Features

- **Student Authentication:** Register and log in securely.
- **Student Dashboard:** View learning statistics and activity.
- **Course Catalogue:** Browse available learning courses.
- **AI Tutor:** Ask questions and receive educational explanations using a built-in demo knowledge base.
- **Study Notes:** Create, view, and delete personal notes.
- **Study Planner:** Add tasks, mark them as completed, and delete them.
- **Quiz:** Answer questions and save quiz results.
- **Responsive Design:** Use the application on desktop and mobile screens.

## Technologies Used

| Area | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | SQLite |
| Authentication | bcryptjs, JSON Web Tokens |
| API | REST API |
| Development Tools | Visual Studio Code, Git, GitHub |

## Project Structure

```text
EduGenius-AI-Learning-Assistant/
│
├── public/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── index-backup.html
│   ├── style-backup.css
│   └── app-backup.js
│
├── database.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

### Requirements
- Node.js 18 or later
- Git
- Visual Studio Code

### Steps

1. Clone the repository:

```bash
git clone https://github.com/violasruthi/EduGenius-AI-Learning-Assistant.git
```

2. Open the project folder:

```bash
cd EduGenius-AI-Learning-Assistant
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file from the example:

```bash
```

For Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Set a strong, private `JWT_SECRET` in your local `.env` file.

5. Start the application:

```bash
npm start
```

For Windows PowerShell, if `npm` is blocked, use:

```powershell
npm.cmd start
```

6. Open the application:

http://localhost:3000

7. Register a new student account and start using EduGenius.

## Database

EduGenius uses SQLite for persistent data storage.

The database is created automatically when the application starts.

Database tables include:

- `users`
- `courses`
- `notes`
- `tasks`
- `quiz_results`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server health |
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Student login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/dashboard` | Get dashboard statistics |
| GET | `/api/courses` | Get courses |
| GET / POST | `/api/notes` | View and create notes |
| DELETE | `/api/notes/:id` | Delete notes |
| GET / POST | `/api/tasks` | View and create tasks |
| PATCH / DELETE | `/api/tasks/:id` | Update and delete tasks |
| POST | `/api/quiz-results` | Save quiz results |
| GET | `/api/quiz-results` | View quiz results |
| POST | `/api/tutor` | Get a tutor response |

Protected API endpoints require a valid Bearer token.

## Important Note

The current AI Tutor uses a small built-in demo knowledge base. It does not connect to a live AI model yet. A live AI provider can be integrated in a future version.

## Security

- Passwords are hashed before storage.
- Authentication uses JSON Web Tokens.
- Secret keys should be stored in the local `.env` file.
- Never upload `.env` files, passwords, or API keys to GitHub.

## Future Enhancements

- Integration with a live AI model.
- More courses and interactive lessons.
- More quiz questions and subjects.
- Student progress tracking and reports.
- Improved learning recommendations.

## Author

**M. Snehasruthi**

## Project

**EduGenius – AI Learning Assistant**

A web-based platform created to support students in managing and improving their learning activities.



const API = "/api";
let token = localStorage.getItem("eduToken") || "";
let currentUser = null;

const $ = (id) => document.getElementById(id);

async function api(path, options = {}) {
    const headers = {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
    };

    const response = await fetch(`${API}${path}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
    }

    return data;
}

function showError(id, message) {
    $(id).textContent = message;
}

function showAuth() {
    $("authView").hidden = false;
    $("dashboardView").hidden = true;
}

function showDashboard() {
    $("authView").hidden = true;
    $("dashboardView").hidden = false;
}

function showLoginForm() {
    $("loginForm").hidden = false;
    $("registerForm").hidden = true;
    $("showLogin").classList.add("active");
    $("showRegister").classList.remove("active");
}

function showRegisterForm() {
    $("loginForm").hidden = true;
    $("registerForm").hidden = false;
    $("showRegister").classList.add("active");
    $("showLogin").classList.remove("active");
}

$("showLogin").addEventListener("click", showLoginForm);
$("showRegister").addEventListener("click", showRegisterForm);

// REGISTER
$("registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("registerError", "");

    const name = $("registerName").value.trim();
    const email = $("registerEmail").value.trim();
    const password = $("registerPassword").value;

    try {
        const data = await api("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password })
        });

        token = data.token;
        currentUser = data.user;
        localStorage.setItem("eduToken", token);

        $("registerForm").reset();
        await enterDashboard();
    } catch (error) {
        showError("registerError", error.message);
    }
});

// LOGIN
$("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("loginError", "");

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;

    try {
        const data = await api("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        token = data.token;
        currentUser = data.user;
        localStorage.setItem("eduToken", token);

        $("loginForm").reset();
        await enterDashboard();
    } catch (error) {
        showError("loginError", error.message);
    }
});

// LOGOUT
$("logoutBtn").addEventListener("click", () => {
    token = "";
    currentUser = null;
    localStorage.removeItem("eduToken");
    showAuth();
    showLoginForm();
});

// ENTER DASHBOARD
async function enterDashboard() {
    showDashboard();

    $("userName").textContent = currentUser.name;
    $("profileName").textContent = currentUser.name;
    $("userAvatar").textContent = currentUser.name.charAt(0).toUpperCase();

    await Promise.all([
        loadCourses(),
        loadDashboard(),
        loadNotes(),
        loadTasks()
    ]);
}

// COURSES
async function loadCourses() {
    try {
        const data = await api("/courses");
        const courses = data.courses || [];

        $("courseCount").textContent = courses.length;
        const list = $("courseList");
        list.replaceChildren();

        courses.forEach((course, index) => {
            const card = document.createElement("article");
            card.className = "course-card";

            const icon = document.createElement("div");
            icon.className = `course-icon ${["purple", "blue", "orange"][index % 3]}`;
            icon.textContent = "📘";

            const title = document.createElement("h3");
            title.textContent = course.title;

            const category = document.createElement("p");
            category.textContent = course.category;

            const description = document.createElement("p");
            description.textContent = course.description;

            const level = document.createElement("small");
            level.textContent = `Level: ${course.level}`;

            card.append(icon, title, category, description, level);
            list.appendChild(card);
        });
    } catch (error) {
        console.error("Course loading failed:", error);
    }
}

// DASHBOARD STATISTICS
async function loadDashboard() {
    try {
        const data = await api("/dashboard");
        const stats = data.stats;

        $("noteCount").textContent = stats.notes;
        $("taskCount").textContent = stats.tasks;
        $("quizAverage").textContent = `${stats.averageScore}%`;
    } catch (error) {
        console.error("Dashboard loading failed:", error);
    }
}

// AI TUTOR
function showMessage(text, type) {
    const div = document.createElement("div");
    div.className = type === "user" ? "user-message" : "bot-message";
    div.textContent = text;
    $("messages").appendChild(div);
    $("messages").scrollTop = $("messages").scrollHeight;
}

$("chatForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const input = $("question");
    const question = input.value.trim();
    if (!question) return;

    showMessage(question, "user");
    input.value = "";

    const loading = document.createElement("div");
    loading.className = "bot-message";
    loading.textContent = "Thinking...";
    $("messages").appendChild(loading);

    try {
        const data = await api("/tutor", {
            method: "POST",
            body: JSON.stringify({ question })
        });

        loading.textContent = data.answer || "No answer received.";
    } catch (error) {
        loading.textContent = error.message;
    }
});

// NOTES
async function loadNotes() {
    try {
        const data = await api("/notes");
        const list = $("noteList");
        list.replaceChildren();

        data.notes.forEach((note) => {
            const item = document.createElement("div");
            item.className = "note-item";

            const heading = document.createElement("strong");
            heading.textContent = note.title;

            const content = document.createElement("p");
            content.textContent = note.body;

            const remove = document.createElement("button");
            remove.className = "task-delete";
            remove.textContent = "Delete";

            remove.addEventListener("click", async () => {
                try {
                    await api(`/notes/${note.id}`, { method: "DELETE" });
                    await loadNotes();
                    await loadDashboard();
                } catch (error) {
                    alert(error.message);
                }
            });

            item.append(heading, remove, content);
            list.appendChild(item);
        });

        $("noteCount").textContent = data.notes.length;
    } catch (error) {
        console.error("Notes loading failed:", error);
    }
}

$("saveNote").addEventListener("click", async () => {
    const title = $("noteTitle").value.trim();
    const body = $("noteContent").value.trim();

    if (!title || !body) {
        alert("Enter a title and note content.");
        return;
    }

    try {
        await api("/notes", {
            method: "POST",
            body: JSON.stringify({ title, body })
        });

        $("noteTitle").value = "";
        $("noteContent").value = "";

        await loadNotes();
        await loadDashboard();
        alert("Note saved successfully!");
    } catch (error) {
        alert(error.message);
    }
});

// STUDY PLANNER
async function loadTasks() {
    try {
        const data = await api("/tasks");
        const list = $("taskList");
        list.replaceChildren();

        data.tasks.forEach((task) => {
            const li = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = Boolean(task.completed);

            checkbox.addEventListener("change", async () => {
                try {
                    await api(`/tasks/${task.id}`, {
                        method: "PATCH",
                        body: JSON.stringify({ completed: checkbox.checked })
                    });
                    await loadTasks();
                    await loadDashboard();
                } catch (error) {
                    alert(error.message);
                }
            });

            const span = document.createElement("span");
            span.textContent = task.title;
            span.style.textDecoration = task.completed ? "line-through" : "none";

            const remove = document.createElement("button");
            remove.className = "task-delete";
            remove.textContent = "Delete";

            remove.addEventListener("click", async () => {
                try {
                    await api(`/tasks/${task.id}`, { method: "DELETE" });
                    await loadTasks();
                    await loadDashboard();
                } catch (error) {
                    alert(error.message);
                }
            });

            li.append(checkbox, span, remove);
            list.appendChild(li);
        });

        const pending = data.tasks.filter(task => !task.completed).length;
        $("taskCount").textContent = pending;
    } catch (error) {
        console.error("Tasks loading failed:", error);
    }
}

$("taskForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const input = $("taskInput");
    const title = input.value.trim();

    if (!title) return;

    try {
        await api("/tasks", {
            method: "POST",
            body: JSON.stringify({ title })
        });

        input.value = "";
        await loadTasks();
        await loadDashboard();
    } catch (error) {
        alert(error.message);
    }
});

// QUIZ
const quiz = {
    question: "What does HTML stand for?",
    options: [
        "Hyper Text Markup Language",
        "High Tech Modern Language",
        "Home Tool Markup Language",
        "Hyper Transfer Machine Language"
    ],
    answer: 0
};

quiz.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.className = "quiz-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "quiz";
    radio.value = index;

    label.append(radio, document.createTextNode(option));
    $("quizOptions").appendChild(label);
});

$("quizSubmit").addEventListener("click", async () => {
    const selected = document.querySelector('input[name="quiz"]:checked');
    const result = $("quizResult");

    if (!selected) {
        result.textContent = "Please select an answer.";
        return;
    }

    const score = Number(selected.value) === quiz.answer ? 1 : 0;

    try {
        await api("/quiz-results", {
            method: "POST",
            body: JSON.stringify({
                subject: "HTML",
                score,
                total: 1
            })
        });

        result.textContent = score
            ? "Correct! Excellent work! 🎉 Your result has been saved."
            : "Incorrect. Your result has been saved. Try again!";

        $("quizSubmit").disabled = true;
        await loadDashboard();
    } catch (error) {
        result.textContent = error.message;
    }
});

// DARK MODE
const themeButton = $("themeBtn");

function updateTheme() {
    const dark = localStorage.getItem("eduTheme") === "dark";
    document.body.classList.toggle("dark", dark);
    themeButton.textContent = dark ? "☀ Light Mode" : "☾ Dark Mode";
}

themeButton.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark");
    localStorage.setItem("eduTheme", dark ? "dark" : "light");
    updateTheme();
});

updateTheme();

// INITIAL AUTHENTICATION CHECK
async function initializeApp() {
    if (!token) {
        showAuth();
        return;
    }

    try {
        const data = await api("/auth/me");
        currentUser = data.user;
        await enterDashboard();
    } catch (error) {
        token = "";
        localStorage.removeItem("eduToken");
        showAuth();
    }
}

initializeApp();


const messages = document.getElementById("messages");

function showMessage(text, type) {
    const div = document.createElement("div");
    div.className = type === "user" ? "user-message" : "bot-message";
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

// AI Assistant
document.getElementById("chatForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const input = document.getElementById("question");
    const question = input.value.trim();

    if (!question) return;

    showMessage(question, "user");
    input.value = "";

    const loading = document.createElement("div");
    loading.className = "bot-message";
    loading.textContent = "Thinking...";
    messages.appendChild(loading);

    try {
        // Connect this URL to your existing AI backend route.
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: question })
        });

        if (!response.ok) {
            throw new Error("AI API is not available.");
        }

        const data = await response.json();
        loading.textContent =
            data.reply || data.response || data.message ||
            "The server returned no answer.";

    } catch (error) {
        loading.textContent =
            "AI connection is not configured yet. Please check your backend API.";
        console.error(error);
    }
});

// Quiz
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

const quizOptions = document.getElementById("quizOptions");

quiz.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.className = "quiz-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "quiz";
    radio.value = index;

    label.append(radio, document.createTextNode(option));
    quizOptions.appendChild(label);
});

document.getElementById("quizSubmit").addEventListener("click", () => {
    const selected = document.querySelector('input[name="quiz"]:checked');
    const result = document.getElementById("quizResult");

    if (!selected) {
        result.textContent = "Please select an answer.";
        return;
    }

    result.textContent = Number(selected.value) === quiz.answer
        ? "Correct! Excellent work! 🎉"
        : "Incorrect. Try again!";
});

// Notes - local browser storage
function loadNotes() {
    const notes = JSON.parse(localStorage.getItem("eduNotes") || "[]");
    const list = document.getElementById("noteList");
    list.replaceChildren();

    notes.forEach((note, index) => {
        const item = document.createElement("div");
        item.className = "note-item";

        const heading = document.createElement("strong");
        heading.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            const updated = JSON.parse(localStorage.getItem("eduNotes") || "[]");
            updated.splice(index, 1);
            localStorage.setItem("eduNotes", JSON.stringify(updated));
            loadNotes();
        });

        item.append(heading, remove, content);
        list.appendChild(item);
    });
}

document.getElementById("saveNote").addEventListener("click", () => {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) {
        alert("Enter a title and note content.");
        return;
    }

    const notes = JSON.parse(localStorage.getItem("eduNotes") || "[]");
    notes.push({ title, content });

    localStorage.setItem("eduNotes", JSON.stringify(notes));

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";

    loadNotes();
});

loadNotes();

// Study planner
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem("eduTasks") || "[]");
    const list = document.getElementById("taskList");
    list.replaceChildren();

    tasks.forEach((task, index) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            const updated = JSON.parse(localStorage.getItem("eduTasks") || "[]");
            updated[index].done = checkbox.checked;
            localStorage.setItem("eduTasks", JSON.stringify(updated));
            loadTasks();
        });

        const span = document.createElement("span");
        span.textContent = task.text;
        span.style.textDecoration = task.done ? "line-through" : "none";

        const remove = document.createElement("button");
        remove.className = "task-delete";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            const updated = JSON.parse(localStorage.getItem("eduTasks") || "[]");
            updated.splice(index, 1);
            localStorage.setItem("eduTasks", JSON.stringify(updated));
            loadTasks();
        });

        li.append(checkbox, span, remove);
        list.appendChild(li);
    });
}

document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const input = document.getElementById("taskInput");
    const text = input.value.trim();

    if (!text) return;

    const tasks = JSON.parse(localStorage.getItem("eduTasks") || "[]");
    tasks.push({ text, done: false });

    localStorage.setItem("eduTasks", JSON.stringify(tasks));
    input.value = "";
    loadTasks();
});

loadTasks();

// Dark mode
const themeButton = document.getElementById("themeBtn");

if (localStorage.getItem("eduTheme") === "dark") {
    document.body.classList.add("dark");
    themeButton.textContent = "☀ Light Mode";
}

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");
    localStorage.setItem("eduTheme", dark ? "dark" : "light");

    themeButton.textContent = dark ? "☀ Light Mode" : "☾ Dark Mode";
});

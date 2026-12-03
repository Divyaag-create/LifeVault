/* =====================================
   LIFEVAULT PRODUCTIVITY HUB
===================================== */

const $ = id => document.getElementById(id);

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem("lifevault_" + key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem("lifevault_" + key, JSON.stringify(value));
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* WELCOME */

function updateWelcome() {
    const hour = new Date().getHours();

    let greeting = "Good evening! 🌙";

    if (hour < 12) greeting = "Good morning! ☀️";
    else if (hour < 17) greeting = "Good afternoon! 🌿";

    $("greeting").textContent = greeting;

    $("fullDate").textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

updateWelcome();

/* TASK MANAGER */

let selectedDate = localDateString();
let currentFilter = "All";

let tasksByDate = loadData("tasks", {});

function getTasks() {
    if (!tasksByDate[selectedDate]) {
        tasksByDate[selectedDate] = [];
    }

    return tasksByDate[selectedDate];
}

function saveTasks() {
    saveData("tasks", tasksByDate);
}

function renderTasks() {
    const list = $("taskList");
    const tasks = getTasks();

    list.innerHTML = "";

    let filtered = tasks.filter(task => {
        if (currentFilter === "Pending") return !task.done;
        if (currentFilter === "Completed") return task.done;
        return true;
    });

    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                ✨ Nothing here yet. Add a task to get started!
            </div>
        `;
    }

    filtered.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item" + (task.done ? " done" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const content = document.createElement("div");
        content.className = "task-content";

        const title = document.createElement("div");
        title.className = "task-title";
        title.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        meta.textContent = task.category;

        content.append(title, meta);

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "small-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const newTitle = prompt("Edit your task:", task.title);

            if (newTitle && newTitle.trim()) {
                task.title = newTitle.trim();
                saveTasks();
                renderTasks();
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "small-btn delete-btn";
        deleteButton.textContent = "×";

        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this task?")) {
                tasksByDate[selectedDate] =
                    tasks.filter(t => t.id !== task.id);

                saveTasks();
                renderTasks();
            }
        });

        actions.append(editButton, deleteButton);

        item.append(checkbox, content, priority, actions);
        list.appendChild(item);
    });

    updateStats();
}

$("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("taskInput").value.trim();

    if (!title) return;

    getTasks().push({
        id: makeId(),
        title,
        category: $("taskCategory").value,
        priority: $("taskPriority").value,
        done: false
    });

    saveTasks();

    $("taskInput").value = "";
    currentFilter = "All";

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "All"
        );
    });

    renderTasks();
});

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        renderTasks();
    });
});

function updateStats() {
    const tasks = getTasks();

    const total = tasks.length;
    const completed = tasks.filter(task => task.done).length;
    const pending = total - completed;

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    $("totalTasks").textContent = total;
    $("completedTasks").textContent = completed;
    $("pendingTasks").textContent = pending;
    $("productivity").textContent = percentage + "%";
}

/* CALENDAR */

let calendarDate = new Date();

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    $("monthYear").textContent =
        calendarDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    const grid = $("calendarGrid");
    grid.innerHTML = "";

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    days.forEach(day => {
        const cell = document.createElement("div");
        cell.className = "calendar-day weekday";
        cell.textContent = day;
        grid.appendChild(cell);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const numberOfDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        grid.appendChild(empty);
    }

    for (let day = 1; day <= numberOfDays; day++) {
        const cell = document.createElement("div");

        const date = new Date(year, month, day);
        const dateString = localDateString(date);

        cell.className = "calendar-day";
        cell.textContent = day;

        if (dateString === localDateString()) {
            cell.classList.add("today");
        }

        if (dateString === selectedDate) {
            cell.classList.add("selected");
        }

        cell.addEventListener("click", () => {
            selectedDate = dateString;

            renderCalendar();
            renderTasks();
        });

        grid.appendChild(cell);
    }
}

$("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

$("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

$("todayBtn").addEventListener("click", () => {
    selectedDate = localDateString();
    calendarDate = new Date();

    renderCalendar();
    renderTasks();
});

/* WEEKLY SCHEDULE */

let schedules = loadData("schedules", []);

function renderSchedule() {
    const list = $("scheduleList");
    list.innerHTML = "";

    if (!schedules.length) {
        list.innerHTML = `<div class="empty-state">Add activities to organise your week.</div>`;
        return;
    }

    const order = [
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday"
    ];

    [...schedules]
        .sort((a, b) => order.indexOf(a.day) - order.indexOf(b.day))
        .forEach(activity => {
            const item = document.createElement("div");
            item.className = "schedule-item";

            const day = document.createElement("strong");
            day.textContent = activity.day;

            const text = document.createElement("span");
            text.textContent = activity.title;

            const remove = document.createElement("button");
            remove.className = "small-btn delete-btn";
            remove.textContent = "×";

            remove.addEventListener("click", () => {
                schedules = schedules.filter(a => a.id !== activity.id);
                saveData("schedules", schedules);
                renderSchedule();
            });

            item.append(day, text, remove);
            list.appendChild(item);
        });
}

$("scheduleForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("scheduleInput").value.trim();
    if (!title) return;

    schedules.push({
        id: makeId(),
        day: $("scheduleDay").value,
        title
    });

    saveData("schedules", schedules);
    $("scheduleInput").value = "";

    renderSchedule();
});

/* HABIT TRACKER */

let habits = loadData("habits", [
    { id: makeId(), title: "Read for 20 minutes" },
    { id: makeId(), title: "Drink enough water" },
    { id: makeId(), title: "Learn something new" },
    { id: makeId(), title: "Organise my space" }
]);

let habitChecks = loadData("habitChecks", {});

function renderHabits() {
    const list = $("habitList");
    list.innerHTML = "";

    const todayChecks = habitChecks[selectedDate] || [];

    habits.forEach(habit => {
        const item = document.createElement("div");
        const completed = todayChecks.includes(habit.id);

        item.className = "habit-item" + (completed ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = completed;

        checkbox.addEventListener("change", () => {
            if (!habitChecks[selectedDate]) {
                habitChecks[selectedDate] = [];
            }

            if (checkbox.checked) {
                habitChecks[selectedDate].push(habit.id);
            } else {
                habitChecks[selectedDate] =
                    habitChecks[selectedDate].filter(id => id !== habit.id);
            }

            saveData("habitChecks", habitChecks);
            renderHabits();
        });

        const title = document.createElement("span");
        title.textContent = habit.title;

        const remove = document.createElement("button");
        remove.className = "small-btn delete-btn";
        remove.textContent = "×";

        remove.addEventListener("click", () => {
            habits = habits.filter(h => h.id !== habit.id);
            saveData("habits", habits);
            renderHabits();
        });

        item.append(checkbox, title, remove);
        list.appendChild(item);
    });
}

$("habitForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("habitInput").value.trim();
    if (!title) return;

    habits.push({
        id: makeId(),
        title
    });

    saveData("habits", habits);
    $("habitInput").value = "";

    renderHabits();
});

/* GOALS */

let goals = loadData("goals", []);

function renderGoals() {
    const list = $("goalList");
    list.innerHTML = "";

    if (!goals.length) {
        list.innerHTML = `<div class="empty-state">Add a goal you'd like to achieve! ✨</div>`;
        return;
    }

    goals.forEach(goal => {
        const item = document.createElement("div");

        item.className = "goal-item" + (goal.done ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.done;

        checkbox.addEventListener("change", () => {
            goal.done = checkbox.checked;
            saveData("goals", goals);
            renderGoals();
        });

        const title = document.createElement("span");
        title.textContent = goal.title;

        const type = document.createElement("small");
        type.className = "goal-type";
        type.textContent = goal.type;

        const remove = document.createElement("button");
        remove.className = "small-btn delete-btn";
        remove.textContent = "×";

        remove.addEventListener("click", () => {
            goals = goals.filter(g => g.id !== goal.id);
            saveData("goals", goals);
            renderGoals();
        });

        item.append(checkbox, title, type, remove);
        list.appendChild(item);
    });
}

$("goalForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("goalInput").value.trim();
    if (!title) return;

    goals.push({
        id: makeId(),
        title,
        type: $("goalType").value,
        done: false
    });

    saveData("goals", goals);
    $("goalInput").value = "";

    renderGoals();
});

/* QUICK NOTES */

const notesKey = "lifevault_notes";

$("notes").value = loadData(notesKey, {});

$("notes").addEventListener("input", () => {
    saveData(notesKey, $("notes").value);
    $("notesStatus").textContent = "✓ Saved automatically";
});

/* FOCUS TIMER */

let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimer() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    $("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

$("startTimer").addEventListener("click", () => {
    if (timerInterval) return;

    $("timerStatus").textContent = "Focus session in progress. 🌿";

    timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimer();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;

            $("timerStatus").textContent = "Session complete! Take a short break. ✨";
            alert("Focus session completed! Well done.");
        }
    }, 1000);
});

$("pauseTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    $("timerStatus").textContent = "Timer paused.";
});

$("resetTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;

    timerSeconds = 25 * 60;
    updateTimer();

    $("timerStatus").textContent = "Ready for a focused session?";
});

/* REMINDERS */

let reminders = loadData("reminders", []);

function renderReminders() {
    const list = $("reminderList");
    list.innerHTML = "";

    if (!reminders.length) {
        list.innerHTML = `<div class="empty-state">No reminders yet. Add an important date!</div>`;
        return;
    }

    reminders
        .sort((a, b) => a.date.localeCompare(b.date))
        .forEach(reminder => {
            const item = document.createElement("div");
            item.className = "reminder-item";

            const icon = document.createElement("div");
            icon.className = "reminder-icon";
            icon.textContent = "🔔";

            const content = document.createElement("div");
            content.className = "reminder-content";

            const title = document.createElement("strong");
            title.textContent = reminder.title;

            const date = document.createElement("small");
            date.textContent = new Date(
                reminder.date + "T00:00:00"
            ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

            content.append(title, date);

            const remove = document.createElement("button");
            remove.className = "small-btn delete-btn";
            remove.textContent = "×";

            remove.addEventListener("click", () => {
                reminders = reminders.filter(r => r.id !== reminder.id);
                saveData("reminders", reminders);
                renderReminders();
            });

            item.append(icon, content, remove);
            list.appendChild(item);
        });
}

$("reminderForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("reminderInput").value.trim();
    const date = $("reminderDate").value;

    if (!title || !date) return;

    reminders.push({
        id: makeId(),
        title,
        date
    });

    saveData("reminders", reminders);

    $("reminderInput").value = "";
    $("reminderDate").value = "";

    renderReminders();
});

/* INSPIRATIONAL QUOTES */

const quotes = [
    {
        text: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    },
    {
        text: "The secret of getting ahead is getting started.",
        author: "Mark Twain"
    },
    {
        text: "It always seems impossible until it's done.",
        author: "Nelson Mandela"
    },
    {
        text: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt"
    },
    {
        text: "Small steps every day lead to big results.",
        author: "Daily Reminder"
    },
    {
        text: "Your future is created by what you do today.",
        author: "Daily Reminder"
    }
];

$("newQuote").addEventListener("click", () => {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];

    $("quoteText").textContent = quote.text;
    $("quoteAuthor").textContent = "— " + quote.author;
});

/* INITIAL RENDER */

renderTasks();
renderCalendar();
renderSchedule();
renderHabits();
renderGoals();
renderReminders();
updateTimer();

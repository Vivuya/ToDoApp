/* ========== 1. DATA (the "kitchen") ========== */
const STORAGE_KEY = "todo-tasks";
let tasks = loadTasks();      // the array that holds every task
let currentFilter = "all";    // "all", "active" or "done"

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(text, priority, due) {
  tasks.unshift({
    id: crypto.randomUUID(),
    text: text,
    priority: priority,
    due: due,
    done: false,
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.done = !task.done;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(function (t) { return t.id !== id; });
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(function (t) { return !t.done; });
  saveTasks();
  render();
}

/* ========== 2. PAGE ELEMENTS ========== */
const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const priorityInput = document.querySelector("#priority-input");
const dueInput = document.querySelector("#due-input");
const list = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty");
const summary = document.querySelector("#summary");
const count = document.querySelector("#count");
const progressBar = document.querySelector("#progress-bar");
const filterButtons = document.querySelectorAll(".filter");
const clearBtn = document.querySelector("#clear-done");

document.querySelector("#today-date").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/* ========== 3. DISPLAY (the "waiter") ========== */
function render() {
  const visible = tasks.filter(function (t) {
    if (currentFilter === "active") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });

  list.textContent = "";
  const today = new Date().toLocaleDateString("en-CA"); // format: YYYY-MM-DD

  visible.forEach(function (task) {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.dataset.id = task.id;
    li.dataset.priority = task.priority;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark as done");

    const body = document.createElement("div");
    body.className = "task-body";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    body.append(text);

    if (task.due) {
      const due = document.createElement("span");
      const overdue = task.due < today && !task.done;
      due.className = "task-due" + (overdue ? " overdue" : "");
      const prettyDate = new Date(task.due + "T00:00").toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      });
      due.textContent = (overdue ? "Overdue: " : "Due ") + prettyDate;
      body.append(due);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "\u00D7";
    deleteBtn.setAttribute("aria-label", "Delete task");

    li.append(checkbox, body, deleteBtn);
    list.append(li);
  });

  updateStats(visible.length);
}

function updateStats(visibleCount) {
  const total = tasks.length;
  const done = tasks.filter(function (t) { return t.done; }).length;
  const left = total - done;

  progressBar.style.width = total ? (done / total) * 100 + "%" : "0";
  summary.textContent = total
    ? done + " of " + total + " completed"
    : "Nothing here yet. Add your first task below.";
  count.textContent = left + (left === 1 ? " task left" : " tasks left");
  clearBtn.hidden = done === 0;

  emptyMessage.hidden = visibleCount > 0;
  if (visibleCount === 0) {
    emptyMessage.textContent =
      currentFilter === "done" ? "No completed tasks yet."
      : currentFilter === "active" ? "All caught up. Nice work."
      : "Your list is empty.";
  }
}

/* ========== 4. EVENTS ========== */
form.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  addTask(text, priorityInput.value, dueInput.value);
  form.reset();
  priorityInput.value = "medium";
  taskInput.focus();
});

// One listener for the whole list (event delegation)
list.addEventListener("click", function (event) {
  const li = event.target.closest(".task");
  if (!li) return;

  if (event.target.closest(".btn-delete")) {
    deleteTask(li.dataset.id);
  } else if (event.target.matches("input[type='checkbox']")) {
    toggleTask(li.dataset.id);
  }
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(function (b) { b.classList.toggle("active", b === button); });
    render();
  });
});

clearBtn.addEventListener("click", clearCompleted);

render();
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "tomorrow-procrastination-tasks-v1";
const TAX_MINUTES_PER_POSTPONEMENT = 15;
let currentCalculation = null;
let tasks = loadTasks();

const funnyMessages = [
  "You have rescheduled this task more times than a cancelled concert.",
  "This task has been waiting so long it deserves a loyalty card.",
  "Your future self has filed a formal complaint.",
  "At this point, the task and your calendar are in a long-distance relationship.",
  "Your to-do list is starting to look like a museum of good intentions.",
  "This task has more comebacks than your favorite sitcom.",
  "Tomorrow called. It said, “Please stop forwarding this to me.”"
];

function loadTasks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function persistTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function formatDuration(minutes) {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}
function createBreakdown(task, hours) {
  const minutes = Math.max(6, Math.round(hours * 60));
  const chunks = [
    { title: `Open a document or workspace for “${task}”.`, fraction: 0.05 },
    { title: "Write down the one outcome that means this task is done.", fraction: 0.10 },
    { title: "Do the first small piece — no polishing yet.", fraction: 0.35 },
    { title: "Take a short break, then finish the next piece.", fraction: 0.30 },
    { title: "Review, tidy up, and mark it complete.", fraction: 0.20 }
  ];
  return chunks.map((item, index) => ({
    id: `${Date.now()}-${index}`,
    text: item.title,
    minutes: Math.max(1, Math.round(minutes * item.fraction)),
    done: false
  }));
}
function calculate(task, postponements, hours) {
  const lostMinutes = postponements * TAX_MINUTES_PER_POSTPONEMENT;
  const workMinutes = hours * 60;
  const message = funnyMessages[Math.min(funnyMessages.length - 1, Math.floor(postponements / 2))];
  return { task, postponements, hours, lostMinutes, workMinutes, message, steps: createBreakdown(task, hours) };
}
function renderCalculation(data) {
  currentCalculation = data;
  $("emptyResult").hidden = true;
  $("resultContent").hidden = false;
  $("resultTask").textContent = `“${data.task}”`;
  $("lostTime").textContent = formatDuration(data.lostMinutes);
  $("remainingTime").textContent = formatDuration(data.workMinutes);
  $("funnyMessage").textContent = data.message;
  $("progressLabel").textContent = "0% done";
  $("progressBar").style.width = "0%";
  renderSteps(data.steps);
}
function renderSteps(steps) {
  $("stepsEmpty").hidden = steps.length > 0;
  $("stepsList").innerHTML = "";
  $("stepsCount").textContent = `${steps.length} steps`;
  steps.forEach((step, index) => {
    const li = document.createElement("li");
    if (step.done) li.classList.add("done");
    const number = document.createElement("span");
    number.className = "step-number";
    number.textContent = step.done ? "✓" : String(index + 1).padStart(2, "0");
    const text = document.createElement("span");
    text.textContent = `${step.text} · about ${formatDuration(step.minutes)}`;
    li.append(number, text);
    $("stepsList").appendChild(li);
  });
}
function renderSavedTasks() {
  const root = $("savedTasks");
  root.innerHTML = "";
  $("savedCount").textContent = `${tasks.length} saved`;
  $("savedEmpty").hidden = tasks.length > 0;
  tasks.forEach((task) => {
    const card = document.createElement("article");
    card.className = `task-card${task.completed ? " completed" : ""}`;
    const top = document.createElement("div");
    top.className = "task-card-top";
    const tag = document.createElement("span");
    tag.className = "task-tag";
    tag.textContent = task.completed ? "Completed" : `${task.postponements} postponements`;
    const del = document.createElement("button");
    del.className = "delete-task";
    del.type = "button";
    del.title = "Delete task";
    del.setAttribute("aria-label", `Delete ${task.task}`);
    del.textContent = "×";
    del.addEventListener("click", () => deleteTask(task.id));
    top.append(tag, del);

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.task;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.textContent = `${formatDuration(task.lostMinutes)} lost · ${formatDuration(task.workMinutes)} work left`;
    const actions = document.createElement("div");
    actions.className = "task-actions";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = task.completed ? "Mark as active" : "I did it ✓";
    toggle.addEventListener("click", () => toggleTask(task.id));
    const view = document.createElement("button");
    view.type = "button";
    view.textContent = "View steps";
    view.addEventListener("click", () => {
      renderCalculation({ ...task, steps: task.steps || createBreakdown(task.task, task.hours) });
      $("resultPanel").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    actions.append(toggle, view);
    card.append(top, title, meta, actions);
    root.appendChild(card);
  });
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function saveCurrentTask() {
  if (!currentCalculation) return;
  const alreadySaved = tasks.some(t => t.task.toLowerCase() === currentCalculation.task.toLowerCase() && !t.completed);
  if (alreadySaved) {
    showToast("This task is already in your accountability corner.");
    return;
  }
  tasks.unshift({ ...currentCalculation, id: `${Date.now()}`, completed: false });
  persistTasks();
  renderSavedTasks();
  showToast("Saved. Your future self has been notified. 🪴");
}
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  persistTasks();
  renderSavedTasks();
  showToast("Task removed.");
}
function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  persistTasks();
  renderSavedTasks();
  const task = tasks.find(t => t.id === id);
  showToast(task && task.completed ? "Look at you, doing the thing! 🎉" : "Task back on your list.");
}
$("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const task = $("taskName").value.trim();
  const postponements = Number($("postponements").value);
  const hours = Number($("workHours").value);
  if (!task) return showToast("Give your task a name first.");
  if (!Number.isFinite(postponements) || postponements < 0 || postponements > 10000) return showToast("Enter postponements from 0 to 10,000.");
  if (!Number.isFinite(hours) || hours <= 0 || hours > 10000) return showToast("Work time must be greater than 0 hours.");
  renderCalculation(calculate(task, postponements, hours));
  showToast("Your procrastination tax has been calculated.");
});
$("resetBtn").addEventListener("click", () => {
  if (!tasks.length) return showToast("Your task list is already clear.");
  if (!confirm("Clear all saved tasks from this browser?")) return;
  tasks = [];
  persistTasks();
  renderSavedTasks();
  showToast("Fresh start. No judgment.");
});

// Add a save action after the result is available.
const saveButton = document.createElement("button");
saveButton.type = "button";
saveButton.className = "primary-btn";
saveButton.style.marginTop = "14px";
saveButton.innerHTML = 'Save this task to my list <span>＋</span>';
saveButton.addEventListener("click", saveCurrentTask);
$("resultContent").appendChild(saveButton);

renderSavedTasks();

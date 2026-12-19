// ==========================================
// 1. WORKING POMODORO / STUDY TIMER
// ==========================================
let timeLeft = 25 * 60; // 25 Minutes
let timerInterval = null;
let isRunning = false;

const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startTimer");
const pauseBtn = document.getElementById("pauseTimer");
const resetBtn = document.getElementById("resetTimer");

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

startBtn.addEventListener("click", () => {
  if (!isRunning) {
    isRunning = true;
    timerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        isRunning = false;
        alert("🎉 Focus session complete! Take a break.");
        timeLeft = 25 * 60;
        updateTimerDisplay();
      }
    }, 1000);
  }
});

pauseBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  isRunning = false;
});

resetBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  isRunning = false;
  timeLeft = 25 * 60;
  updateTimerDisplay();
});

// ==========================================
// 2. LIVE TASKS MANAGER (WITH LOCAL STORAGE)
// ==========================================
let tasks = JSON.parse(localStorage.getItem("futoria_tasks")) || [
  { id: 1, title: "Combined Maths Calculus Revision", date: "Today", icon: "📐" },
  { id: 2, title: "Physics Unit 3 Past Paper practice", date: "Tomorrow", icon: "⚡" },
  { id: 3, title: "Chemistry Organic Reactions sheet", date: "Saturday", icon: "🧪" }
];

const taskContainer = document.getElementById("taskContainer");
const totalTasksCount = document.getElementById("totalTasksCount");
const taskLiveCount = document.getElementById("taskLiveCount");
const inProgressCount = document.getElementById("inProgressCount");

function renderTasks() {
  taskContainer.innerHTML = "";
  tasks.forEach((task) => {
    const taskCard = document.createElement("div");
    taskCard.className = "task-item";
    taskCard.innerHTML = `
      <div class="task-top">
        <span class="task-icon">${task.icon}</span>
        <span class="task-close" onclick="deleteTask(${task.id})">✕</span>
      </div>
      <div class="task-title">${task.title}</div>
      <div class="task-footer">${task.date}</div>
    `;
    taskContainer.appendChild(taskCard);
  });

  totalTasksCount.textContent = tasks.length;
  taskLiveCount.textContent = tasks.length;
  inProgressCount.textContent = tasks.length > 0 ? "1" : "0";
  localStorage.setItem("futoria_tasks", JSON.stringify(tasks));
}

function addNewTaskPrompt() {
  const title = prompt("Enter your study task:");
  if (title && title.trim() !== "") {
    const icons = ["📚", "📐", "🧪", "⚡", "💻"];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];
    const newTask = {
      id: Date.now(),
      title: title.trim(),
      date: "Upcoming",
      icon: randomIcon
    };
    tasks.push(newTask);
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  renderTasks();
}

document.getElementById("openTaskModal").addEventListener("click", addNewTaskPrompt);

// Initialize Dashboard
updateTimerDisplay();
renderTasks();

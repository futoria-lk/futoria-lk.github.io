// ==========================================
// 1. INTERACTIVE CHART.JS STUDY GRAPH
// ==========================================
let studyChart;

const weekData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  hours: [4.5, 6.0, 3.5, 7.0, 5.2, 8.0, 6.5]
};

const monthData = {
  labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
  hours: [32, 28, 36, 42]
};

function initChart() {
  const ctx = document.getElementById("studyChart").getContext("2d");
  
  // Custom Sleek Gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 180);
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.25)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0.0)");

  studyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: weekData.labels,
      datasets: [{
        label: "Study Hours",
        data: weekData.hours,
        borderColor: "#ffffff",
        borderWidth: 2.5,
        backgroundColor: gradient,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#ffffff",
        pointRadius: 4,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#000",
          titleColor: "#fff",
          bodyColor: "#aaa",
          displayColors: false,
          callbacks: {
            label: function(context) {
              return ` ${context.parsed.y} Hours Studied`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#666" }
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.05)" },
          ticks: { color: "#666" }
        }
      }
    }
  });
}

function updateChartData(mode) {
  const buttons = document.querySelectorAll(".toggle-btn");
  buttons.forEach(btn => btn.classList.remove("active"));
  
  if (mode === "week") {
    buttons[0].classList.add("active");
    studyChart.data.labels = weekData.labels;
    studyChart.data.datasets[0].data = weekData.hours;
    document.getElementById("totalStudyHours").textContent = "28.5";
  } else {
    buttons[1].classList.add("active");
    studyChart.data.labels = monthData.labels;
    studyChart.data.datasets[0].data = monthData.hours;
    document.getElementById("totalStudyHours").textContent = "138";
  }
  studyChart.update();
}

// ==========================================
// 2. INTERACTIVE GOALS & SYLLABUS CIRCLE
// ==========================================
let goals = JSON.parse(localStorage.getItem("futoria_goals")) || [
  { text: "Solve 2023 C.Maths Pure Paper", done: false },
  { text: "Complete Physics Mechanics Revision", done: true },
  { text: "Read Organic Chemistry Carbonyl Sheet", done: false },
  { text: "Practice ICT Python Database questions", done: false }
];

function renderGoals() {
  const goalsList = document.getElementById("goalsList");
  goalsList.innerHTML = "";
  
  let completedCount = 0;

  goals.forEach((goal, index) => {
    if (goal.done) completedCount++;

    const item = document.createElement("div");
    item.className = `goal-item ${goal.done ? "done" : ""}`;
    item.innerHTML = `
      <input type="checkbox" ${goal.done ? "checked" : ""} onchange="toggleGoal(${index})">
      <span>${goal.text}</span>
    `;
    goalsList.appendChild(item);
  });

  const percentage = Math.round((completedCount / goals.length) * 100) || 0;
  
  // Update texts
  document.getElementById("goalCompletedCount").textContent = `${completedCount}/${goals.length}`;
  document.getElementById("progressCircleValue").textContent = `${percentage}%`;
  document.getElementById("goalPercentText").textContent = `${percentage}%`;

  // Update SVG Circular progress
  const circle = document.getElementById("progressCircle");
  const circumference = 2 * Math.PI * 40; // 251.2
  const offset = circumference - (percentage / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  localStorage.setItem("futoria_goals", JSON.stringify(goals));
}

function toggleGoal(index) {
  goals[index].done = !goals[index].done;
  renderGoals();
}

// ==========================================
// 3. WORKING TIMER WITH AUDIO BEEP
// ==========================================
let timeLeft = 25 * 60;
let timerInterval = null;
let isRunning = false;

const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startTimer");
const pauseBtn = document.getElementById("pauseTimer");
const resetBtn = document.getElementById("resetTimer");

function playBeep() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
  } catch (e) {
    console.log("Audio not allowed yet");
  }
}

function updateTimer() {
  const min = Math.floor(timeLeft / 60);
  const sec = timeLeft % 60;
  timerDisplay.textContent = `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

startBtn.addEventListener("click", () => {
  if (!isRunning) {
    isRunning = true;
    timerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateTimer();
      } else {
        clearInterval(timerInterval);
        isRunning = false;
        playBeep();
        alert("🎉 Session completed!");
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
  updateTimer();
});

function setTimerMode(minutes) {
  clearInterval(timerInterval);
  isRunning = false;
  timeLeft = minutes * 60;
  updateTimer();
  document.querySelectorAll(".mode-pill").forEach(p => p.classList.remove("active"));
  event.target.classList.add("active");
}

// ==========================================
// 4. AUTO-SAVING STUDY NOTES
// ==========================================
const quickNotes = document.getElementById("quickNotes");
quickNotes.value = localStorage.getItem("futoria_notes") || "";

quickNotes.addEventListener("input", () => {
  localStorage.setItem("futoria_notes", quickNotes.value);
});

// ==========================================
// 5. A/L EXAM COUNTDOWN
// ==========================================
function updateExamCountdown() {
  // Approximate GCE A/L Date: Nov 25, 2026
  const targetDate = new Date("2026-11-25").getTime();
  const now = new Date().getTime();
  const diff = targetDate - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  document.getElementById("examCountdown").textContent = `${days > 0 ? days : 0} Days`;
}

// ==========================================
// 6. TASKS MANAGER
// ==========================================
let tasks = JSON.parse(localStorage.getItem("futoria_tasks")) || [
  { id: 1, title: "Mechanics Relative Velocity questions", date: "Today", icon: "📐" },
  { id: 2, title: "Inorganic Reaction chart memorizing", date: "Tomorrow", icon: "🧪" }
];

function renderTasks() {
  const container = document.getElementById("taskContainer");
  container.innerHTML = "";
  tasks.forEach((t) => {
    const item = document.createElement("div");
    item.className = "task-item";
    item.innerHTML = `
      <div class="task-top">
        <span>${t.icon}</span>
        <span class="task-close" onclick="deleteTask(${t.id})">✕</span>
      </div>
      <div class="task-title">${t.title}</div>
      <div class="task-footer">${t.date}</div>
    `;
    container.appendChild(item);
  });

  document.getElementById("taskLiveCount").textContent = tasks.length;
  document.getElementById("activeTaskCount").textContent = tasks.length;
  localStorage.setItem("futoria_tasks", JSON.stringify(tasks));
}

function addNewTaskPrompt() {
  const val = prompt("Enter new study task:");
  if (val && val.trim()) {
    tasks.push({
      id: Date.now(),
      title: val.trim(),
      date: "Upcoming",
      icon: "📚"
    });
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
}

function filterSubject(sub) {
  alert(`Filtered to ${sub} modules! Full Subject pages coming next.`);
}

// Initialize everything on load
window.onload = () => {
  initChart();
  renderGoals();
  renderTasks();
  updateTimer();
  updateExamCountdown();
};

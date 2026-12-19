const htmlEl = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const toastEl = document.getElementById("toast");

const savedTheme = localStorage.getItem("futoria-theme") || "dark";
applyTheme(savedTheme);

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  localStorage.setItem("futoria-theme", theme);
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  }
}

themeToggle?.addEventListener("click", () => {
  const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

let toastTimer;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

document.querySelectorAll("[data-toast]").forEach((btn) => {
  btn.addEventListener("click", () => showToast(btn.dataset.toast));
});

// Study timer (25 min default)
const DEFAULT_SECONDS = 25 * 60;
let remaining = DEFAULT_SECONDS;
let intervalId = null;

const timerDisplay = document.getElementById("timerDisplay");
const timerStart = document.getElementById("timerStart");
const timerReset = document.getElementById("timerReset");

function renderTimer() {
  if (!timerDisplay) return;
  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;
}

timerStart?.addEventListener("click", () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    timerStart.textContent = "Start";
    return;
  }
  timerStart.textContent = "Pause";
  intervalId = setInterval(() => {
    if (remaining > 0) {
      remaining -= 1;
      renderTimer();
    } else {
      clearInterval(intervalId);
      intervalId = null;
      timerStart.textContent = "Start";
      showToast("Session complete.");
    }
  }, 1000);
});

timerReset?.addEventListener("click", () => {
  clearInterval(intervalId);
  intervalId = null;
  remaining = DEFAULT_SECONDS;
  renderTimer();
  if (timerStart) timerStart.textContent = "Start";
});

renderTimer();

const htmlEl = document.documentElement;
const bodyEl = document.body;
const themeToggle = document.getElementById("themeToggle");
const toastEl = document.getElementById("toast");

// Intro Screen
const introScreen = document.getElementById("introScreen");
const enterDashboardBtn = document.getElementById("enterDashboardBtn");
const replayIntroBtn = document.getElementById("replayIntroBtn");

function enterDashboard() {
  introScreen?.classList.add("hide");
  bodyEl.classList.remove("intro-active");
}

function showIntro() {
  closeDrawer();
  introScreen?.classList.remove("hide");
  bodyEl.classList.add("intro-active");
}

enterDashboardBtn?.addEventListener("click", enterDashboard);
replayIntroBtn?.addEventListener("click", showIntro);

// Left Slide-out Menu Drawer
const sideDrawer = document.getElementById("sideDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const openMenuBtn = document.getElementById("openMenuBtn");
const closeMenuBtn = document.getElementById("closeMenuBtn");

function openDrawer() {
  sideDrawer?.classList.add("open");
  drawerBackdrop?.classList.add("open");
  sideDrawer?.setAttribute("aria-hidden", "false");
  drawerBackdrop?.setAttribute("aria-hidden", "false");
  openMenuBtn?.setAttribute("aria-expanded", "true");
  bodyEl.classList.add("drawer-open");
}

function closeDrawer() {
  sideDrawer?.classList.remove("open");
  drawerBackdrop?.classList.remove("open");
  sideDrawer?.setAttribute("aria-hidden", "true");
  drawerBackdrop?.setAttribute("aria-hidden", "true");
  openMenuBtn?.setAttribute("aria-expanded", "false");
  bodyEl.classList.remove("drawer-open");
}

openMenuBtn?.addEventListener("click", openDrawer);
closeMenuBtn?.addEventListener("click", closeDrawer);
drawerBackdrop?.addEventListener("click", closeDrawer);

document.querySelectorAll(".drawer-link").forEach((link) => {
  link.addEventListener("click", closeDrawer);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sideDrawer?.classList.contains("open")) {
    closeDrawer();
  }
});

// Theme Toggle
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

// Toast Notifications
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

// Study Planner (localStorage)
const PLANNER_KEY = "futoria-study-plans";
const plannerForm = document.getElementById("plannerForm");
const plannerList = document.getElementById("plannerList");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let plans = [];
try {
  plans = JSON.parse(localStorage.getItem(PLANNER_KEY) || "[]");
  if (!Array.isArray(plans)) plans = [];
} catch {
  plans = [];
}

function savePlans() {
  localStorage.setItem(PLANNER_KEY, JSON.stringify(plans));
}

function renderPlans() {
  if (!plannerList) return;
  if (plans.length === 0) {
    plannerList.innerHTML = `<p class="meta" style="margin:0.25rem 0;">No study tasks yet. Add your first session above.</p>`;
    return;
  }
  plannerList.innerHTML = plans
    .map(
      (p, i) => `
      <div class="plan-item ${p.done ? "done" : ""}">
        <div class="plan-meta">
          <strong>${escapeHtml(p.task)}</strong>
          <span class="plan-badge">${escapeHtml(p.subject)} &bull; ${escapeHtml(p.time)}</span>
        </div>
        <div class="plan-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="toggle" data-index="${i}">${p.done ? "Undo" : "Done"}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="delete" data-index="${i}">Delete</button>
        </div>
      </div>`
    )
    .join("");
}

plannerList?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  if (!Number.isInteger(idx) || !plans[idx]) return;
  if (btn.dataset.action === "toggle") {
    plans[idx].done = !plans[idx].done;
    savePlans();
    renderPlans();
  } else if (btn.dataset.action === "delete") {
    plans.splice(idx, 1);
    savePlans();
    renderPlans();
  }
});

plannerForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const subject = document.getElementById("planSubject")?.value || "Combined Maths";
  const task = document.getElementById("planTask")?.value.trim();
  const time = document.getElementById("planTime")?.value.trim();
  if (!task || !time) return;
  plans.unshift({ subject, task, time, done: false });
  savePlans();
  renderPlans();
  plannerForm.reset();
  showToast("Study task added.");
});

renderPlans();

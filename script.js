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

// Auth modal (demo / localStorage)
const authModal = document.getElementById("authModal");
const openLoginBtn = document.getElementById("openLoginBtn");
const closeLoginBtn = document.getElementById("closeLoginBtn");
const loginForm = document.getElementById("loginForm");
const googleDemoBtn = document.getElementById("googleDemoBtn");

const AUTH_KEY = "futoria-user";

function syncAuthButton() {
  if (!openLoginBtn) return;
  const saved = localStorage.getItem(AUTH_KEY);
  openLoginBtn.textContent = saved ? saved.split("@")[0] : "Login";
}

function openAuth() {
  const saved = localStorage.getItem(AUTH_KEY);
  if (saved) {
    localStorage.removeItem(AUTH_KEY);
    syncAuthButton();
    showToast("Signed out.");
    return;
  }
  authModal?.classList.add("open");
  authModal?.setAttribute("aria-hidden", "false");
}

function closeAuth() {
  authModal?.classList.remove("open");
  authModal?.setAttribute("aria-hidden", "true");
}

openLoginBtn?.addEventListener("click", openAuth);
closeLoginBtn?.addEventListener("click", closeAuth);

authModal?.addEventListener("click", (e) => {
  if (e.target === authModal) closeAuth();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && authModal?.classList.contains("open")) {
    closeAuth();
  }
});

loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail")?.value.trim();
  if (!email) return;
  localStorage.setItem(AUTH_KEY, email);
  syncAuthButton();
  closeAuth();
  showToast(`Signed in as ${email}`);
});

googleDemoBtn?.addEventListener("click", () => {
  localStorage.setItem(AUTH_KEY, "student@futoria.lk");
  syncAuthButton();
  closeAuth();
  showToast("Signed in with Google (demo).");
});

syncAuthButton();

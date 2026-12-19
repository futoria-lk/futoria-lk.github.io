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
  renderMarksChart();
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

document.querySelectorAll("[data-toast]").forEach((el) => {
  el.addEventListener("click", () => showToast(el.dataset.toast));
});

// Helpers
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDayKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// Study Planner (localStorage)
const PLANNER_KEY = "futoria-study-plans";
const DAILY_LOG_KEY = "futoria-daily-task-log";
const plannerForm = document.getElementById("plannerForm");
const plannerList = document.getElementById("plannerList");

let plans = [];
try {
  plans = JSON.parse(localStorage.getItem(PLANNER_KEY) || "[]");
  if (!Array.isArray(plans)) plans = [];
} catch {
  plans = [];
}

let dailyLog = {};
try {
  dailyLog = JSON.parse(localStorage.getItem(DAILY_LOG_KEY) || "{}");
  if (!dailyLog || typeof dailyLog !== "object") dailyLog = {};
} catch {
  dailyLog = {};
}

function savePlans() {
  localStorage.setItem(PLANNER_KEY, JSON.stringify(plans));
}

function recordTodayTaskActivity() {
  const key = getDayKey(0);
  const doneCount = plans.filter((p) => p.done).length;
  dailyLog[key] = { done: doneCount, total: Math.max(plans.length, doneCount) };
  localStorage.setItem(DAILY_LOG_KEY, JSON.stringify(dailyLog));
}

function renderPlans() {
  if (!plannerList) return;
  if (plans.length === 0) {
    plannerList.innerHTML = `<p class="meta" style="margin:0.25rem 0;">No study tasks yet. Add your first session above.</p>`;
  } else {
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
  renderDailyTaskChart();
}

plannerList?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  if (!Number.isInteger(idx) || !plans[idx]) return;
  if (btn.dataset.action === "toggle") {
    plans[idx].done = !plans[idx].done;
    savePlans();
    recordTodayTaskActivity();
    renderPlans();
  } else if (btn.dataset.action === "delete") {
    plans.splice(idx, 1);
    savePlans();
    recordTodayTaskActivity();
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
  recordTodayTaskActivity();
  renderPlans();
  plannerForm.reset();
  showToast("Study task added.");
});

// Daily Tasks Graph (Last 7 Days)
const taskBarsEl = document.getElementById("taskBars");
const taskSummaryEl = document.getElementById("taskSummary");
const taskRateBadgeEl = document.getElementById("taskRateBadge");

function renderDailyTaskChart() {
  if (!taskBarsEl) return;

  const days = [];
  for (let i = -6; i <= 0; i += 1) {
    const key = getDayKey(i);
    const label = new Date(key + "T00:00:00").toLocaleDateString("en", { weekday: "short" });
    let entry = dailyLog[key];
    if (i === 0 && plans.length > 0) {
      entry = { done: plans.filter((p) => p.done).length, total: plans.length };
    }
    const done = entry?.done || 0;
    const total = entry?.total || 0;
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    days.push({ key, label, done, total, pct });
  }

  const today = days[days.length - 1];
  if (taskSummaryEl) taskSummaryEl.textContent = `${today.done} / ${today.total} completed today`;
  if (taskRateBadgeEl) taskRateBadgeEl.textContent = `${today.pct}%`;

  taskBarsEl.innerHTML = days
    .map(
      (d) => `
      <div class="bar-col" title="${d.label}: ${d.done}/${d.total} (${d.pct}%)">
        <span class="bar-val">${d.done}</span>
        <div class="bar-track">
          <div class="bar-fill" style="height:${d.pct}%;"></div>
        </div>
        <span class="bar-label">${d.label}</span>
      </div>`
    )
    .join("");
}

// Paper Marks Graph (localStorage + SVG)
const MARKS_KEY = "futoria-paper-marks";
const marksForm = document.getElementById("marksForm");
const marksFilter = document.getElementById("marksFilter");
const marksSvg = document.getElementById("marksSvg");
const marksSummary = document.getElementById("marksSummary");
const marksList = document.getElementById("marksList");

let marks = [];
try {
  marks = JSON.parse(localStorage.getItem(MARKS_KEY) || "[]");
  if (!Array.isArray(marks)) marks = [];
} catch {
  marks = [];
}

function saveMarks() {
  localStorage.setItem(MARKS_KEY, JSON.stringify(marks));
}

function renderMarksChart() {
  if (!marksSvg) return;
  const filter = marksFilter?.value || "ALL";
  const items = filter === "ALL" ? marks : marks.filter((m) => m.subject === filter);

  const isLight = htmlEl.getAttribute("data-theme") === "light";
  const strokeColor = isLight ? "#09090b" : "#ffffff";
  const gridColor = isLight ? "rgba(9,9,11,0.12)" : "rgba(255,255,255,0.12)";
  const textColor = isLight ? "#52525b" : "#8e8e93";

  if (items.length === 0) {
    if (marksSummary) marksSummary.textContent = "Average: --%";
    marksSvg.innerHTML = `
      <line x1="36" y1="35" x2="404" y2="35" stroke="${gridColor}" stroke-dasharray="3 3" />
      <line x1="36" y1="88" x2="404" y2="88" stroke="${gridColor}" stroke-dasharray="3 3" />
      <line x1="36" y1="140" x2="404" y2="140" stroke="${gridColor}" stroke-dasharray="3 3" />
      <text x="220" y="92" text-anchor="middle" fill="${textColor}" font-size="12">Add paper marks below to plot trend</text>
    `;
    if (marksList) marksList.innerHTML = "";
    return;
  }

  const avg = Math.round(items.reduce((acc, m) => acc + m.score, 0) / items.length);
  if (marksSummary) marksSummary.textContent = `Average: ${avg}% (${items.length} papers)`;

  const left = 38;
  const right = 404;
  const top = 22;
  const bottom = 142;
  const width = right - left;
  const height = bottom - top;

  const coords = items.map((m, idx) => {
    const x = items.length === 1 ? left + width / 2 : left + (idx / (items.length - 1)) * width;
    const y = bottom - (Math.max(0, Math.min(100, m.score)) / 100) * height;
    return { ...m, x, y };
  });

  const gridLines = [100, 50, 0]
    .map((val) => {
      const y = bottom - (val / 100) * height;
      return `
        <line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="${gridColor}" stroke-dasharray="3 3" />
        <text x="4" y="${y + 4}" fill="${textColor}" font-size="10">${val}%</text>
      `;
    })
    .join("");

  const polyline = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const dots = coords
    .map(
      (p) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${strokeColor}" />
      <text x="${p.x.toFixed(1)}" y="${Math.max(14, p.y - 9).toFixed(1)}" text-anchor="middle" fill="${textColor}" font-size="10">${p.score}%</text>
    `
    )
    .join("");

  marksSvg.innerHTML = `
    ${gridLines}
    <polyline fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="${polyline}" />
    ${dots}
  `;

  if (marksList) {
    marksList.innerHTML = marks
      .map((m, i) => {
        if (filter !== "ALL" && m.subject !== filter) return "";
        return `
          <span class="mark-chip">
            <span>${escapeHtml(m.subject)}: ${escapeHtml(m.label)}</span>
            <strong>${m.score}%</strong>
            <button type="button" data-del-mark="${i}" aria-label="Delete mark">&times;</button>
          </span>
        `;
      })
      .join("");
  }
}

marksForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const subject = document.getElementById("markSubject")?.value || "Combined Maths";
  const label = document.getElementById("markLabel")?.value.trim();
  const score = Number(document.getElementById("markScore")?.value);
  if (!label || Number.isNaN(score) || score < 0 || score > 100) return;

  marks.push({ subject, label, score });
  saveMarks();
  renderMarksChart();
  marksForm.reset();
  showToast("Paper mark saved.");
});

marksFilter?.addEventListener("change", renderMarksChart);

marksList?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-del-mark]");
  if (!btn) return;
  const idx = Number(btn.dataset.delMark);
  if (!Number.isInteger(idx) || !marks[idx]) return;
  marks.splice(idx, 1);
  saveMarks();
  renderMarksChart();
});

renderPlans();
renderMarksChart();

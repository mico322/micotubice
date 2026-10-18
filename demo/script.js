/* ============================================================
   Corporate Office Hours — landing page script
   Edit the CONFIG block below to change the event details.
   ============================================================ */
const CONFIG = {
  // Local time in ISO format. Includes the +08:00 offset (Philippines). Change as needed.
  eventStart: "2026-10-22T10:00:00+08:00",
  durationMinutes: 60,
  title: "Corporate Office Hours — Free Live Webinar",
  description: "Real talk about meetings, burnout, and promotions. Zoom link will be emailed after you register.",
  location: "Zoom (link sent by email)",
  totalSeats: 500,
  seatsTaken: 437, // starting number, used for the "spots left" display
  attendeeLabel: "2,400+",

  // Where the form posts. Leave empty to simulate success (demo mode).
  // Works with Formspree, Getform, Make/Zapier webhooks, or your own endpoint, e.g.:
  // endpoint: "https://formspree.io/f/yourFormId",
  endpoint: ""
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- Event date / time labels ---------- */
const eventDate = new Date(CONFIG.eventStart);

function formatEventLabels() {
  const dateOpts = { weekday: "short", month: "short", day: "numeric" };
  const timeOpts = { hour: "numeric", minute: "2-digit", timeZoneName: "short" };
  $("#eventDate").textContent = eventDate.toLocaleDateString(undefined, dateOpts);
  $("#eventTime").textContent = eventDate.toLocaleTimeString(undefined, timeOpts);
}

/* ---------- Countdown ---------- */
function pad(n) { return String(n).padStart(2, "0"); }

function tickCountdown() {
  const diff = eventDate - new Date();
  if (diff <= 0) {
    $(".card-label").textContent = "We're live!";
    $("#countdown").innerHTML = '<div style="grid-column:1/-1"><b>🔴 LIVE</b><small>happening now</small></div>';
    clearInterval(countdownTimer);
    return;
  }
  const s = Math.floor(diff / 1000);
  $("#cdDays").textContent = pad(Math.floor(s / 86400));
  $("#cdHours").textContent = pad(Math.floor((s % 86400) / 3600));
  $("#cdMins").textContent = pad(Math.floor((s % 3600) / 60));
  $("#cdSecs").textContent = pad(s % 60);
}
let countdownTimer;

/* ---------- Spots left (persisted per browser) ---------- */
function safeStorage() {
  try { const k = "__t"; localStorage.setItem(k, "1"); localStorage.removeItem(k); return localStorage; }
  catch { return null; }
}
const store = safeStorage();

function getSeatsTaken() {
  const saved = store && parseInt(store.getItem("coh_seats"), 10);
  return Number.isFinite(saved) ? saved : CONFIG.seatsTaken;
}
function renderSpots() {
  const left = Math.max(CONFIG.totalSeats - getSeatsTaken(), 0);
  $("#spotsLeft").textContent = left.toLocaleString();
}

/* ---------- Mobile nav ---------- */
function initNav() {
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

/* ---------- Ticker: duplicate content for a seamless loop ---------- */
function initTicker() {
  const track = $("#tickerTrack");
  track.innerHTML += track.innerHTML;
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
}

/* ---------- Sticky CTA: show after hero, hide near the form ---------- */
function initStickyCta() {
  const cta = $("#stickyCta");
  const form = $("#register");
  const hero = $(".hero");
  const update = () => {
    const y = window.scrollY;
    const formTop = form.getBoundingClientRect().top + y;
    const formBottom = formTop + form.offsetHeight;
    const pastHero = y > hero.offsetHeight * 0.7;
    const inForm = y + window.innerHeight > formTop + 120 && y < formBottom;
    cta.classList.toggle("show", pastHero && !inForm);
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ---------- Confetti ---------- */
function confetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#e8738f", "#f4c95d", "#b9d3b6", "#cdbdf0", "#f6b8c6", "#2b2230"];
  const box = $("#confetti");
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 2.2 + Math.random() * 2.2 + "s";
    p.style.animationDelay = Math.random() * 0.6 + "s";
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(p);
    setTimeout(() => p.remove(), 5500);
  }
}

/* ---------- Form validation ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FREE_MAIL = /@(gmail|yahoo|hotmail|outlook|icloud|proton)\./i;

function setError(input, msg) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.toggle("invalid", Boolean(msg));
  const err = $(".error", field);
  if (err) err.textContent = msg || "";
  input.setAttribute("aria-invalid", msg ? "true" : "false");
}

function validateField(input) {
  const v = input.value.trim();
  switch (input.id) {
    case "name":
      if (v.length < 2) return setError(input, "Please add your name."), false;
      break;
    case "email":
      if (!EMAIL_RE.test(v)) return setError(input, "That email doesn't look right."), false;
      break;
    case "company":
      if (v.length < 2) return setError(input, "Which company are you with?"), false;
      break;
    case "role":
      if (!v) return setError(input, "Pick the one that fits best."), false;
      break;
  }
  setError(input, "");
  return true;
}

function validateConsent() {
  const box = $("#consent");
  const err = $("#consentError");
  if (!box.checked) { err.textContent = "Please tick this so we can send your link."; return false; }
  err.textContent = "";
  return true;
}

/* ---------- Form submit ---------- */
function initForm() {
  const form = $("#regForm");
  const inputs = ["name", "email", "company", "role"].map(id => $("#" + id));

  inputs.forEach(inp => {
    inp.addEventListener("blur", () => validateField(inp));
    inp.addEventListener("input", () => { if (inp.closest(".field").classList.contains("invalid")) validateField(inp); });
  });
  $("#consent").addEventListener("change", validateConsent);

  // Gentle nudge for personal email addresses (not a blocker).
  $("#email").addEventListener("blur", (e) => {
    if (EMAIL_RE.test(e.target.value) && FREE_MAIL.test(e.target.value)) {
      toast("Tip: a work email helps us send your team resources 💼");
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const okFields = inputs.map(validateField).every(Boolean);
    const okConsent = validateConsent();
    if (!okFields || !okConsent) {
      const firstBad = $(".field.invalid input, .field.invalid select", form);
      if (firstBad) firstBad.focus();
      toast("Almost there — a couple of fields need a look.");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    data.eventStart = CONFIG.eventStart;
    data.registeredAt = new Date().toISOString();

    const btn = $("#submitBtn");
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Saving your seat…";

    try {
      await submitRegistration(data);
      onSuccess(data);
    } catch (err) {
      console.error(err);
      toast("Hmm, something went wrong. Please try again in a moment.");
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  });

  $("#resetForm").addEventListener("click", () => {
    form.reset();
    $$(".field", form).forEach(f => f.classList.remove("invalid"));
    $("#success").hidden = true;
    form.hidden = false;
    $("#name").focus();
  });
}

async function submitRegistration(data) {
  if (!CONFIG.endpoint) {
    // Demo mode: simulate network latency.
    await new Promise(r => setTimeout(r, 900));
    return;
  }
  const res = await fetch(CONFIG.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Request failed: " + res.status);
}

function onSuccess(data) {
  if (store) {
    store.setItem("coh_seats", String(getSeatsTaken() + 1));
    store.setItem("coh_registered", data.email);
  }
  renderSpots();

  $("#successName").textContent = data.name.split(" ")[0];
  $("#successEmail").textContent = data.email;
  $("#regForm").hidden = true;
  $("#success").hidden = false;
  $("#success").scrollIntoView({ behavior: "smooth", block: "center" });
  confetti();
}

/* ---------- Add to calendar (.ics download) ---------- */
function toICSDate(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }

function downloadICS() {
  const start = eventDate;
  const end = new Date(start.getTime() + CONFIG.durationMinutes * 60000);
  const esc = (s) => s.replace(/[,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Corporate Office Hours//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@officehours`,
    `DTSTAMP:${toICSDate(new Date())}`,
    `DTSTART:${toICSDate(start)}`,
    `DTEND:${toICSDate(end)}`,
    `SUMMARY:${esc(CONFIG.title)}`,
    `DESCRIPTION:${esc(CONFIG.description)}`,
    `LOCATION:${esc(CONFIG.location)}`,
    "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:Office Hours starts in 15 minutes", "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "corporate-office-hours.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Calendar invite downloaded 📅");
}

/* ---------- Share ---------- */
async function share() {
  const payload = { title: CONFIG.title, text: "Come hang at Corporate Office Hours — free live webinar!", url: location.href.split("#")[0] };
  try {
    if (navigator.share) { await navigator.share(payload); return; }
    await navigator.clipboard.writeText(payload.url);
    toast("Link copied — send it to a coworker 🔗");
  } catch { /* user cancelled share */ }
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  $("#attendeeCount").textContent = CONFIG.attendeeLabel;
  formatEventLabels();
  renderSpots();
  tickCountdown();
  countdownTimer = setInterval(tickCountdown, 1000);

  initNav();
  initTicker();
  initReveal();
  initStickyCta();
  initForm();

  $("#addCal").addEventListener("click", downloadICS);
  $("#shareBtn").addEventListener("click", share);
});

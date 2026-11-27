// ===== Edit the job titles shown by the typing animation =====
const titles = ["Web Developer", "Python Programmer", "AI Enthusiast", "UI Designer"];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

// ----- Profile photo fallback (shows a simple avatar if profile.jpg is missing) -----
const avatar = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#1b1147"/>' +
  '<circle cx="100" cy="78" r="38" fill="#22d3ee"/><path d="M30 200c0-48 31-76 70-76s70 28 70 76z" fill="#8b5cf6"/></svg>');
document.querySelectorAll(".profile").forEach((img) => {
  img.addEventListener("error", () => { img.src = avatar; }, { once: true });
});

// ----- Typing animation -----
const typingEl = $("typing");
let t = 0, c = 0, deleting = false;
function type() {
  const word = titles[t];
  typingEl.textContent = word.slice(0, c);
  if (!deleting && c < word.length) { c++; setTimeout(type, 110); }
  else if (!deleting) { deleting = true; setTimeout(type, 1400); }
  else if (c > 0) { c--; setTimeout(type, 55); }
  else { deleting = false; t = (t + 1) % titles.length; setTimeout(type, 400); }
}
if (reduceMotion) typingEl.textContent = titles[0]; else type();

// ----- Mobile menu -----
const navLinks = $("navLinks"), menuBtn = $("menuBtn");
function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "✕" : "☰";
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ----- Dark / light mode (remembers choice) -----
const root = document.documentElement, themeBtn = $("themeToggle");
function setTheme(mode) {
  root.setAttribute("data-theme", mode);
  themeBtn.textContent = mode === "dark" ? "🌙" : "☀️";
  try { localStorage.setItem("theme", mode); } catch (e) {}
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || "dark");
themeBtn.addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

// ----- Fade-in on scroll + animated skill bars -----
const fills = document.querySelectorAll(".fill");
const fillBar = (f) => { f.style.width = f.dataset.level + "%"; };
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("visible");
      en.target.querySelectorAll(".fill").forEach(fillBar);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".fade-in").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".fade-in").forEach((el) => el.classList.add("visible"));
  fills.forEach(fillBar);
}

// ----- Active nav link, back-to-top button -----
const sections = document.querySelectorAll("main section[id]");
const links = navLinks.querySelectorAll("a");
const toTop = $("toTop");
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  let current = "home";
  sections.forEach((s) => { if (y >= s.offsetTop - 120) current = s.id; });
  links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  toTop.classList.toggle("show", y > 500);
});
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

// ----- Toast message (used by sample project buttons) -----
const toast = $("toast");
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}
document.querySelectorAll("[data-demo]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Sample project. Replace this button's link with your own.");
  });
});

// ----- Contact form validation (demo only, nothing is sent) -----
const form = $("contactForm");
function check(inputId, errId, ok, message) {
  const input = $(inputId);
  $(errId).textContent = ok ? "" : message;
  input.classList.toggle("invalid", !ok);
  return ok;
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const msg = $("message").value.trim();
  const a = check("name", "nameErr", name.length >= 2, "Enter your name (at least 2 characters).");
  const b = check("email", "emailErr", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email address.");
  const d = check("message", "msgErr", msg.length >= 10, "Write a message of at least 10 characters.");
  const out = $("formSuccess");
  if (a && b && d) {
    out.textContent = "Thanks, " + name + "! Your details passed validation. (Demo only: no email was sent.)";
    form.reset();
  } else {
    out.textContent = "";
  }
});

// ----- Footer year -----
$("year").textContent = new Date().getFullYear();

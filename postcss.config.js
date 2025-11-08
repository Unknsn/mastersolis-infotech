// ===========================
// NAVBAR & MOBILE MENU
// ===========================
const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
if (menuBtn) menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));

const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  // only slight shadow on scroll (no heavy elevation)
  navbar.classList.toggle("scrolled", window.scrollY > 40);
});

// ===========================
// PARTICLES (lightweight)
// ===========================
const canvas = document.getElementById("particle-bg");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let particles = [];
  const NUM = 60;
  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    particles = Array.from({ length: NUM }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(59,130,246,0.12)";
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  resize();
  draw();
}

// ===========================
// INITIAL REVEAL BEHAVIOR
// ===========================
// At first: lock scrolling beyond the hero
document.documentElement.style.overflowY = "hidden";
document.body.style.overflowY = "hidden";

const discoverBtn = document.getElementById("discover-btn");
const mainSections = document.getElementById("main-sections");
const revealEls = document.querySelectorAll("#main-sections .reveal");

// helper: reveal with stagger
function revealMainSections() {
  if (!mainSections) return;
  // mark wrapper revealed (accessibility)
  mainSections.setAttribute("aria-hidden", "false");
  // enable page scrolling
  document.documentElement.style.overflowY = "";
  document.body.style.overflowY = "";
  // add .show staggered
  revealEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add("show");
    }, 120 * i); // 120ms stagger per element (small)
  });
  // set a flag so we won't re-run if button clicked again
  discoverBtn.disabled = true;
}

if (discoverBtn) {
  discoverBtn.addEventListener("click", (e) => {
    e.preventDefault();
    revealMainSections();
    // smooth scroll slightly down to next section after reveal finishes
    setTimeout(() => {
      const services = document.getElementById("about");
      if (services) services.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120 * (revealEls.length) + 200);
  });
}

// If user navigates with hash (e.g. direct link), ensure sections are visible
if (location.hash && revealEls.length) {
  revealMainSections();
}

// ===========================
// PARALLAX (background shift)
// ===========================
window.addEventListener("scroll", () => {
  document.querySelectorAll(".parallax").forEach(el => {
    el.style.backgroundPositionY = `${window.scrollY * 0.35}px`;
  });
});

// ===========================
// 3D TILT FOR CARDS
// ===========================
document.querySelectorAll(".float-on-hover").forEach(card => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 8; // softer
    const rotateX = ((y / rect.height) - 0.5) * -8;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    card.style.transition = "transform 0.12s ease";
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0) rotateY(0) scale(1)";
    card.style.transition = "transform 0.45s cubic-bezier(.2,1,.22,1)";
  });
});

// ===========================
// SCROLL-TRIGGERED TRANSITIONS (direction aware)
// ===========================
let lastY = window.scrollY;
let scrollTimeout;
function directionAwareReveal() {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    const goingDown = window.scrollY > lastY;
    document.querySelectorAll("#main-sections .reveal").forEach(el => {
      const r = el.getBoundingClientRect();
      const visible = r.top < window.innerHeight * 0.85 && r.bottom > 0;
      if (visible) {
        el.classList.add("show");
        el.style.transform = "translateY(0)";
        el.style.opacity = "1";
      } else {
        // when out of view hide slightly but keep ready
        el.classList.remove("show");
        el.style.transform = goingDown ? "translateY(40px)" : "translateY(-40px)";
        el.style.opacity = "0";
      }
    });
    lastY = window.scrollY;
  }, 80);
}
window.addEventListener("scroll", directionAwareReveal);
window.addEventListener("load", () => {
  // If sections already revealed (clicked or hash), ensure they are visible
  if (document.body.style.overflowY !== "hidden") directionAwareReveal();
});

// ===========================
// MOCK AI CHAT (frontend only)
// ===========================
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

function appendMsg(s, t) {
  if (!chatBox) return;
  const m = document.createElement("div");
  m.className = "my-2";
  m.innerHTML = `<span class="font-bold">${s}:</span> ${t}`;
  chatBox.appendChild(m);
  chatBox.scrollTop = chatBox.scrollHeight;
}

if (sendBtn) {
  sendBtn.addEventListener("click", () => {
    const text = userInput.value.trim();
    if (!text) return;
    appendMsg("You", text);
    userInput.value = "";
    appendMsg("AI", "Thinking...");
    setTimeout(() => {
      const replies = [
        "That’s a great idea! Mastersolis can make it real.",
        "We love innovation — let’s collaborate.",
        "AI is our core, and this fits perfectly.",
        "Brilliant thought! Let’s explore the possibilities."
      ];
      chatBox.lastChild.innerHTML = `<span class="font-bold">AI:</span> ${replies[Math.floor(Math.random() * replies.length)]}`;
    }, 700);
  });
}

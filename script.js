// ===========================
// Basic safety: ensure DOM ready
// ===========================
document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const discoverBtn = document.getElementById("discover-btn");
  const mainSections = document.getElementById("main-sections");
  const revealEls = document.querySelectorAll("#main-sections .reveal");
  const navbar = document.getElementById("navbar");
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  // If any required element is missing, abort gracefully
  if (!mainSections || revealEls.length === 0) {
    console.warn("No main sections found to reveal.");
  }

  // ===========================
  // Prevent scrolling past hero until reveal
  // ===========================
  function lockScroll() {
    document.documentElement.style.overflowY = "hidden";
    document.body.style.overflowY = "hidden";
  }
  function unlockScroll() {
    document.documentElement.style.overflowY = "";
    document.body.style.overflowY = "";
  }

  // Initially lock scrolling to keep focus on hero
  lockScroll();

  // Ensure reveal elements are visually hidden at start (in case CSS wasn't applied)
  revealEls.forEach(el => {
    el.classList.remove("show");
    el.style.opacity = "0";
    el.style.transform = "translateY(40px)";
    el.style.pointerEvents = "none";
  });

  // ===========================
  // Reveal function with stagger
  // ===========================
  let revealed = false;
  function revealMainSections() {
    if (!mainSections || revealed) return;
    revealed = true;

    // mark accessibility
    mainSections.setAttribute("aria-hidden", "false");

    // enable scrolling
    unlockScroll();

    // staggered reveal
    revealEls.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add("show");
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        el.style.pointerEvents = "auto";
      }, 110 * i); // stagger = 110ms
    });

    // If mobile menu was opened or discover clicked multiple times, disable button
    if (discoverBtn) discoverBtn.disabled = true;
  }

  // If Discover button exists, attach listener
  if (discoverBtn) {
    discoverBtn.addEventListener("click", (e) => {
      e.preventDefault();
      revealMainSections();

      // after reveal finishes, optionally scroll slightly to show next content
      setTimeout(() => {
        const firstSection = revealEls[0] ? revealEls[0] : document.getElementById("about");
        if (firstSection) firstSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 110 * revealEls.length + 200);
    });
  }

  // If user opens a hash link (direct), reveal immediately
  if (location.hash && revealEls.length) {
    revealMainSections();
  }

  // ===========================
  // Navbar slight shadow on scroll
  // ===========================
  window.addEventListener("scroll", () => {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  });

  // ===========================
  // Mobile menu toggle
  // ===========================
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
  }

  // ===========================
  // Particle background (lightweight)
  // ===========================
  const canvas = document.getElementById("particle-bg");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    const NUM = 60;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({ length: NUM }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.8,
        dx: (Math.random() - 0.5) * 0.35,
        dy: (Math.random() - 0.5) * 0.35
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(59,130,246,0.10)";
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < -10 || p.x > canvas.width + 10) p.dx *= -1;
        if (p.y < -10 || p.y > canvas.height + 10) p.dy *= -1;
      }
      requestAnimationFrame(drawParticles);
    }

    window.addEventListener("resize", resize);
    resize();
    drawParticles();
  }

  // ===========================
  // 3D Tilt on Hover (cards)
  // uses 'float-on-hover' class
  // ===========================
  function init3DTilt() {
    document.querySelectorAll(".float-on-hover").forEach(card => {
      // ensure card has will-change for smoother transform
      card.style.willChange = "transform";
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 8; // softer range
        const rotateX = ((y / rect.height) - 0.5) * -8;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
        card.style.transition = "transform 0.12s ease";
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "rotateX(0) rotateY(0) scale(1)";
        card.style.transition = "transform 0.45s cubic-bezier(.2,1,.22,1)";
      });
    });
  }
  init3DTilt();

  // ===========================
  // Direction-aware reveal while scrolling (applies after sections are revealed)
  // ===========================
  let lastY = window.scrollY;
  let dirTimeout;
  function directionAware() {
    clearTimeout(dirTimeout);
    dirTimeout = setTimeout(() => {
      const goingDown = window.scrollY > lastY;
      document.querySelectorAll("#main-sections .reveal").forEach(el => {
        const r = el.getBoundingClientRect();
        const visible = r.top < window.innerHeight * 0.85 && r.bottom > 0;
        if (visible) {
          el.classList.add("show");
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        } else {
          el.classList.remove("show");
          el.style.opacity = "0";
          el.style.transform = goingDown ? "translateY(40px)" : "translateY(-40px)";
        }
      });
      lastY = window.scrollY;
    }, 80);
  }

  // Only run direction-aware once reveals are enabled (unlock)
  window.addEventListener("scroll", () => {
    // If user hasn't revealed yet, do nothing (we don't want to auto-reveal)
    if (!revealed) return;
    directionAware();
  });

  // run a final check on load if sections are already visible (e.g., direct link)
  window.addEventListener("load", () => {
    if (revealed) directionAware();
  });
});

// Theme Toggle (Light / Dark)
const themeToggle = document.querySelector("#theme-toggle");
const rootEl = document.documentElement;

const syncThemeButton = () => {
  if (!themeToggle) return;
  const isDark = rootEl.getAttribute("data-theme") === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
};

if (themeToggle) {
  syncThemeButton();
  themeToggle.addEventListener("click", () => {
    const isDark = rootEl.getAttribute("data-theme") === "dark";
    if (isDark) {
      rootEl.removeAttribute("data-theme");
      localStorage.setItem("theme", "light");
    } else {
      rootEl.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    }
    syncThemeButton();
  });
}

// Print / Save Resume PDF
const printButtons = document.querySelectorAll(".print-trigger");
const revealTargets = document.querySelectorAll(".card, .highlights-strip, .resume-banner");

printButtons.forEach((button) => {
  button.addEventListener("click", () => {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
    window.print();
  });
});

// One-Click Copy Email
const copyEmailBtn = document.querySelector("#copy-email");
if (copyEmailBtn) {
  let resetTimer;
  copyEmailBtn.addEventListener("click", async () => {
    const value = copyEmailBtn.getAttribute("data-copy");
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      copyEmailBtn.textContent = "Copied!";
      copyEmailBtn.classList.add("is-copied");
    } catch {
      const tempInput = document.createElement("input");
      tempInput.value = value;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      copyEmailBtn.textContent = "Copied!";
      copyEmailBtn.classList.add("is-copied");
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyEmailBtn.textContent = "Copy email";
      copyEmailBtn.classList.remove("is-copied");
    }, 2000);
  });
}

// Subtle Scroll Reveal
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
revealTargets.forEach((el) => el.classList.add("reveal"));

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// Scroll Progress & Reliable Active Navigation Scroll-Spy
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const trackedSections = navLinks
  .map((link) => {
    const href = link.getAttribute("href");
    const section = href ? document.querySelector(href) : null;
    return section ? { link, section } : null;
  })
  .filter(Boolean);

const updateScrollState = () => {
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max((scrollY / maxScroll) * 100, 0), 100) : 0;
  rootEl.style.setProperty("--scroll-progress", `${progress}%`);

  if (!trackedSections.length) return;

  const navOffset = 120;
  let activePair = trackedSections[0];

  if (maxScroll > 0 && scrollY >= maxScroll - 24) {
    activePair = trackedSections[trackedSections.length - 1];
  } else {
    for (const pair of trackedSections) {
      if (pair.section.getBoundingClientRect().top <= navOffset) {
        activePair = pair;
      }
    }
  }

  navLinks.forEach((link) => link.classList.remove("active"));
  activePair.link.classList.add("active");
};

let ticking = false;
const onScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateScrollState();
      ticking = false;
    });
    ticking = true;
  }
};

updateScrollState();
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });

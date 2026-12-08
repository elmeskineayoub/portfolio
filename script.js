(() => {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js-enabled");

  /* ============ 1. SCROLL PROGRESS & HEADER STATE ============ */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || root.scrollTop;
    const docHeight = root.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.setProperty("--scroll", progress.toFixed(4));
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 16);
    }
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ============ 2. MOBILE NAVIGATION DRAWER ============ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  const setDrawerOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.hidden = !isOpen;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820 && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  /* ============ 3. SCROLL REVEAL ANIMATIONS ============ */
  const revealItems = document.querySelectorAll(".reveal");

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ============ 4. ACTIVE SECTION NAV HIGHLIGHTING ============ */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-link");

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", matches);
    });
  };

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            if (id === "hero") {
              setActiveNav("");
            } else if (id) {
              setActiveNav(id);
            }
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ============ 5. HERO TERMINAL TAB SWITCHER ============ */
  const terminalTabs = document.querySelectorAll(".terminal-tab");
  const panelProfile = document.getElementById("panel-profile");
  const panelFocus = document.getElementById("panel-focus");

  const activateTerminalTab = (targetKey) => {
    terminalTabs.forEach((tab) => {
      const isMatch = tab.dataset.tab === targetKey;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    if (panelProfile && panelFocus) {
      panelProfile.hidden = targetKey !== "profile";
      panelFocus.hidden = targetKey !== "focus";
    }
  };

  terminalTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activateTerminalTab(tab.dataset.tab);
    });
  });

  /* ============ 6. PROJECT FILTERING ============ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll("#project-cards .card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn === button);
      });

      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-filtered-out", !matches);

        if (matches && !prefersReducedMotion && card.animate) {
          card.animate(
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
          );
        }
      });
    });
  });

  /* ============ 7. CURSOR-TRACKED SPOTLIGHT GLOW ============ */
  if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
    const spotlightCards = document.querySelectorAll(".spotlight-card");

    spotlightCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });
  }

  /* ============ 8. ONE-CLICK COPY EMAIL ============ */
  const copyBtn = document.getElementById("copy-email-btn");
  let copyResetTimer = null;

  const fallbackCopyText = (text) => {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  };

  if (copyBtn) {
    const labelEl = copyBtn.querySelector(".copy-label");
    const defaultLabel = labelEl ? labelEl.textContent : "Copy email";

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "ayoubelmeskine4@gmail.com";

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          fallbackCopyText(email);
        }

        copyBtn.classList.add("is-copied");
        if (labelEl) labelEl.textContent = "Copied!";

        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          if (labelEl) labelEl.textContent = defaultLabel;
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ============ 9. LIVE MOROCCO LOCAL TIME ============ */
  const localTimeEl = document.getElementById("local-time");

  const updateLocalTime = () => {
    if (!localTimeEl) return;
    try {
      const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Casablanca",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      localTimeEl.textContent = `Morocco \u00b7 ${formatter.format(new Date())}`;
    } catch {
      localTimeEl.textContent = "Morocco";
    }
  };

  updateLocalTime();
  window.setInterval(updateLocalTime, 30000);
})();

(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const header = $("#site-header");
  const nav = $("#site-nav");
  const menu = $(".menu-toggle");
  const navLinks = all("a", nav);
  const navSections = navLinks.map(link => $(link.hash));

  function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    setMenu(open);
    if (open && navLinks[0]) navLinks[0].focus();
  });
  navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (nav.classList.contains("open") && !header.contains(event.target)) setMenu(false);
  });
  matchMedia("(max-width: 1024px)").addEventListener("change", () => setMenu(false));

  let ticking = false;
  function onScroll() {
    ticking = false;
    header.classList.toggle("solid", scrollY > 10);
    const line = header.offsetHeight + 48;
    navSections.forEach((section, i) => {
      if (!section) return;
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= line && bottom > line) navLinks[i].setAttribute("aria-current", "location");
      else navLinks[i].removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  // Quiet scroll reveals on selected beats (never hides content if IO unavailable or reduced motion).
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const reveals = all("[data-reveal]");
    const revIO = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-pending");
          revIO.unobserve(entry.target);
        }
      }
    }, { threshold: 0.14 });
    reveals.forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("is-pending");
        revIO.observe(el);
      }
    });
  }

  // Lightbox viewer for phone screenshots.
  const viewer = $("#viewer");
  const viewerImage = $("img", viewer);
  const viewerTitle = $("#viewer-title");
  function enlarge(src, title) {
    viewerImage.src = src;
    viewerImage.alt = title;
    viewerTitle.textContent = title;
    viewer.showModal();
    $(".viewer-scroll").scrollTop = 0;
  }
  $(".circle", viewer).addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  all("[data-enlarge]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    enlarge(link.href, $("img", link).alt);
  }));

  // 19 real privacy-masked Android screens.
  const groups = {
    discover: [
      ["search-boards", "Boards", "Search across five job boards",
        "Pick a city or search for remote work across LinkedIn, Indeed, Naukri, Google Jobs and Glassdoor.",
        "Filters unrelated titles, groups duplicates and ranks matches against your resume.",
        "Choose which boards to include. Preview the results before applying."],
      ["search-career", "Career sites", "Look on company sites",
        "Check employers’ career pages for openings that match your search.",
        "Collects verified application links, including localized Personio pages, and flags redirects to jobs lists.",
        "Enter companies yourself or use your contacts. A scan doesn’t send applications."],
      ["search-posts", "Hiring posts", "Find roles in hiring posts",
        "Look for recent recruiter posts about your target role.",
        "Picks out job links and published contact details while filtering unrelated updates.",
        "Preview the posts and decide which opportunities to follow."],
      ["search-hr", "HR emails", "Find recruiter contacts",
        "See the contact status and confidence before you send an email.",
        "Checks public addresses, respects opt-outs and tracks the 60-day cooldown.",
        "Review contacts before sending. Addresses are hidden in this example."],
      ["naukri-alerts", "Naukri alerts", "Collect jobs from Naukri alerts",
        "Paste links from an alert email to review the roles in the app.",
        "Extracts job links and removes tracking parameters.",
        "Select the jobs to keep and finish your applications on your phone."]
    ],
    pipeline: [
      ["home", "Home", "Your day at a glance",
        "See confirmed applications, recruiter emails, pending questions and resume setup.",
        "Updates the dashboard as searches finish or need an answer.",
        "Review outstanding questions, run a search or pause autopilot."],
      ["jobs-all", "All jobs", "Follow each role by stage",
        "Track drafts, reviews, emails, applications and closed listings in one place.",
        "Ranks matches against your resume and groups repeated listings.",
        "Filter by stage, collapse low-fit roles, or open a single listing."],
      ["jobs-ready", "Ready", "Review your strongest matches",
        "See which roles are ready and which still need an employer link or a step on your phone.",
        "Checks role fit, location and available application routes.",
        "Review the job and choose preview, live apply, or WebView Copilot."],
      ["jobs-review", "Needs review", "Answer a new question",
        "Read the employer’s wording before you respond.",
        "Pauses the application and saves approved answers into Memory Vault for similar forms.",
        "Supply your own salary, consent, visa and work eligibility answers."],
      ["jobs-applied", "Applied", "Check the confirmation",
        "See the jobs where the employer confirmed your application.",
        "Records the receipt to prevent duplicate applications or follow-up emails.",
        "Open a role to check its confirmation details."]
    ],
    control: [
      ["runs-history", "Live runs", "Follow searches in progress",
        "See active, completed, paused and failed tasks on a timeline.",
        "Tracks application and email totals for each run.",
        "Cancel a queued or running task from the timeline."],
      ["runs-schedule", "Schedule", "Choose your hours",
        "Schedule job searches, hiring posts and recruiter outreach together or separately.",
        "Runs scheduled tasks in your private workspace during your chosen hours.",
        "Edit, pause or start any schedule."],
      ["run-detail", "Run detail", "See why a job is on hold",
        "Inspect what a search found, skipped or left for you to finish.",
        "Summarizes results and connected account status.",
        "Expand a held item to see what it needs."],
      ["menu-memory", "Memory", "Review your saved answers",
        "Find your active resume, Document Vault, Master Profile Prompt, saved answers, and sending limits.",
        "Tracks how often an approved answer is reused across forms.",
        "Check your limits, search settings or pause automated runs."]
    ],
    settings: [
      ["reports", "Reports", "See the week in numbers",
        "Review conversion funnel, recruiter emails and confirmed applications.",
        "Separates previews from live submissions.",
        "Refresh the report to check activity over the last seven days."],
      ["settings-server", "Workspace", "Connect your private workspace",
        "Enter the connection details for the workspace we manage for you.",
        "Checks your connection and notifies you when a signed APK update ships.",
        "Check the connection, update or disconnect the app."],
      ["linked-accounts", "Accounts", "Sign in inside NextRole",
        "Connect LinkedIn, Naukri and Indeed directly in the app — no VNC window required.",
        "Saves the session in your workspace profile and clears stale login blocks.",
        "Connect or disconnect each platform separately."],
      ["ai-keys", "AI provider", "Bring your own AI key",
        "Choose OpenAI, Gemini, Grok (xAI) or Groq for Master Profile Prompt answers.",
        "Stores keys write-only on your workspace server and never echoes them back.",
        "Switch providers, pick a model, and adjust safety limits."],
      ["phone-alerts", "Phone alerts", "Know when to step in",
        "Get an alert for a sign-in, security check or new application question.",
        "Sends a prompt to your phone when a task needs your attention.",
        "Set up notifications and test them from the app."]
    ]
  };
  const screens = Object.values(groups).flat();
  const screenPath = key => "assets/images/screen-" + key + ".webp?v=2";

  // Hero phone switcher (upright clean screen, zero overlapping badges).
  const heroBtn = $(".phone-frame");
  const heroImg = $("img", heroBtn);
  const heroChips = all("[data-hero-screen]");
  heroChips.forEach(chip => chip.addEventListener("click", () => {
    const key = chip.dataset.heroScreen;
    const found = screens.find(([id]) => id === key);
    if (!found) return;
    heroChips.forEach(c => {
      const on = c === chip;
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    heroImg.style.opacity = "0.55";
    heroImg.onload = () => { heroImg.style.opacity = "1"; };
    heroImg.src = screenPath(key);
    heroImg.alt = found[2];
    heroBtn.setAttribute("aria-label", "Enlarge the " + found[1] + " screen");
  }));
  heroBtn.addEventListener("click", () => enlarge(heroImg.src, heroImg.alt));

  // Interactive Master Profile Prompt grounding sample (clearly labeled as local sample).
  const samples = {
    challenge: {
      ok: true,
      pill: "Answered",
      mode: "synthesized · 90% confidence",
      answer: "I migrated four production services to Amazon EKS using Terraform modules, keeping deployments repeatable across staging and production.",
      quote: "Source quote: “Migrated 4 production services to Amazon EKS with Terraform”"
    },
    notice: {
      ok: true,
      pill: "Answered",
      mode: "mapped · 95% confidence",
      answer: "15–30 days",
      quote: "Source quote: “Notice period: 30 days, negotiable” (matched exact option verbatim)"
    },
    consent: {
      ok: false,
      pill: "Needs you",
      mode: "hard-gated in code · LLM skipped",
      answer: "Consent checkboxes never auto-fill. This pauses for your tap on Review before continuing.",
      quote: "Blocked by safety rule: consent & declaration checkbox"
    },
    currency: {
      ok: false,
      pill: "Needs you",
      mode: "abstained · missing unit",
      answer: "Expected CTC currency (USD) is not specified in your Master Profile Prompt. NextRole refuses to invent exchange rates.",
      quote: "Profile lists INR only — answer once to remember for similar roles"
    }
  };
  let activeQ = "challenge";
  let activeProvider = "Gemini";
  const qaStatus = $("#qa-status");
  const qaMode = $("#qa-mode");
  const qaAnswer = $("#qa-answer");
  const qaQuote = $("#qa-quote");
  function renderQaSample() {
    const s = samples[activeQ];
    qaStatus.textContent = s.pill;
    qaStatus.className = "status-pill " + (s.ok ? "ok" : "hold");
    qaMode.textContent = s.ok ? s.mode + " · " + activeProvider : s.mode;
    qaAnswer.textContent = s.answer;
    qaQuote.textContent = s.quote;
  }
  all(".q-btn").forEach(btn => btn.addEventListener("click", () => {
    activeQ = btn.dataset.q;
    all(".q-btn").forEach(b => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    renderQaSample();
  }));
  all("[data-provider]").forEach(btn => btn.addEventListener("click", () => {
    activeProvider = btn.dataset.provider;
    all("[data-provider]").forEach(b => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    renderQaSample();
  }));

  // 4-step workflow paired with sticky phone preview.
  const stepCards = all(".step-card");
  const stageImg = $("#stage-image");
  const stageZoom = $("#stage-zoom");
  function activateStep(card) {
    stepCards.forEach(c => {
      const on = c === card;
      c.classList.toggle("active", on);
      $(".step-trigger", c).setAttribute("aria-pressed", String(on));
    });
    const nextSrc = "assets/images/" + card.dataset.stepImg;
    if (stageImg.getAttribute("src") !== nextSrc) {
      stageImg.style.opacity = "0.55";
      stageImg.onload = () => { stageImg.style.opacity = "1"; };
      stageImg.src = nextSrc;
      stageImg.alt = card.dataset.stepAlt;
    }
  }
  stepCards.forEach(card => {
    $(".step-trigger", card).addEventListener("click", () => activateStep(card));
  });
  stageZoom.addEventListener("click", () => enlarge(stageImg.src, stageImg.alt));
  if ("IntersectionObserver" in window && matchMedia("(min-width: 1025px)").matches) {
    const stepIO = new IntersectionObserver(entries => {
      const visible = entries.find(e => e.isIntersecting);
      if (visible) activateStep(visible.target);
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0 });
    stepCards.forEach(card => stepIO.observe(card));
  }

  // Walkthrough video player & chapters.
  const video = $("#demo-video");
  const chapters = all(".chapter-btn");
  const speed = $("#speed");
  const cover = $(".play-cover");
  const message = $("#video-message");
  let activeChapter = -1;
  function syncChapters() {
    const index = chapters.reduce((active, button, i) =>
      video.currentTime + 0.015 >= Number(button.dataset.time) ? i : active, 0);
    const start = Number(chapters[index].dataset.time);
    const end = Number(chapters[index + 1]?.dataset.time || video.duration);
    const ratio = end > start ? (video.currentTime - start) / (end - start) : 0;
    chapters[index].style.setProperty("--progress", Math.min(1, Math.max(0, ratio)));
    if (index === activeChapter) return;
    activeChapter = index;
    chapters.forEach((button, i) => {
      button.classList.toggle("active", i === index);
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  async function playVideo(time) {
    message.textContent = "";
    try {
      if (time !== undefined) video.currentTime = time;
      await video.play();
    } catch (err) {
      if (err.name !== "AbortError") {
        message.textContent = "Playback could not start. Try the player controls or reload the page.";
        cover.hidden = true;
      }
    }
  }
  cover.addEventListener("click", () => {
    playVideo();
    video.focus({ preventScroll: true });
  });
  all(".watch").forEach(link => link.addEventListener("click", event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) playVideo();
  }));
  chapters.forEach(button => button.addEventListener("click", () => {
    playVideo(Number(button.dataset.time));
  }));
  speed.addEventListener("change", () => {
    video.defaultPlaybackRate = video.playbackRate = Number(speed.value);
  });
  video.addEventListener("play", () => {
    cover.hidden = true;
    message.textContent = "";
  });
  video.addEventListener("ended", () => { cover.hidden = false; });
  video.addEventListener("error", () => {
    message.textContent = "The demo video could not load. Check your connection and reload.";
    cover.hidden = true;
  });
  video.addEventListener("timeupdate", syncChapters);
  video.addEventListener("seeked", syncChapters);
  syncChapters();

  // 19-screen App Tour tabs, thumbnails, swipe & keyboard.
  const tabs = all(".tour-tab");
  const thumbs = $("#tour-thumbs");
  const tourImg = $("#tour-image");
  const tourPanel = $("#tour-stage");
  const lastScreen = new Map();
  let current = 0;
  let currentGroup;
  function showScreen(index) {
    current = (index + screens.length) % screens.length;
    const data = screens[current];
    const [key, label, title, desc, auto, control] = data;
    const nextGroup = Object.keys(groups).find(name => groups[name].includes(data));
    lastScreen.set(nextGroup, current);
    if (currentGroup !== nextGroup) {
      currentGroup = nextGroup;
      tabs.forEach(tab => {
        const selected = tab.dataset.group === currentGroup;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected) tourPanel.setAttribute("aria-labelledby", tab.id);
      });
      thumbs.replaceChildren(...groups[currentGroup].map(item => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumb-btn";
        const mini = new Image();
        mini.loading = "lazy";
        mini.alt = "";
        mini.src = screenPath(item[0]);
        btn.append(mini, item[1]);
        btn.addEventListener("click", () => showScreen(screens.indexOf(item)));
        return btn;
      }));
    }
    all("button", thumbs).forEach((btn, i) => {
      const selected = groups[currentGroup][i] === data;
      btn.setAttribute("aria-pressed", String(selected));
      btn.classList.toggle("active", selected);
    });
    const nextSrc = screenPath(key);
    tourImg.alt = title;
    if (tourImg.getAttribute("src") !== nextSrc) tourImg.src = nextSrc;
    $(".tour-zoom").setAttribute("aria-label", "Enlarge " + label + " screenshot");
    $("#tour-title").textContent = title;
    $("#tour-desc").textContent = desc;
    $("#tour-auto").textContent = auto;
    $("#tour-control").textContent = control;
    $("#tour-count").textContent = (current + 1) + " / " + screens.length;
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.group;
      showScreen(lastScreen.get(name) ?? screens.indexOf(groups[name][0]));
    });
    tab.addEventListener("keydown", event => {
      const target = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const next = tabs[(target + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });
  $("#tour-prev").addEventListener("click", () => showScreen(current - 1));
  $("#tour-next").addEventListener("click", () => showScreen(current + 1));
  const tourZoom = $(".tour-zoom");
  let touchStart = null;
  let swiped = false;
  tourZoom.addEventListener("touchstart", e => {
    touchStart = e.touches.length === 1 ? e.touches[0] : null;
    swiped = false;
  }, { passive: true });
  tourZoom.addEventListener("touchend", e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      swiped = true;
      showScreen(current + (dx > 0 ? -1 : 1));
    }
    touchStart = null;
  }, { passive: true });
  tourZoom.addEventListener("click", e => {
    if (swiped && e.detail) {
      swiped = false;
      return;
    }
    swiped = false;
    enlarge(tourImg.src, tourImg.alt);
  });
  showScreen(0);

  // Copy APK SHA-256 checksum.
  const copyBtn = $("#copy-sha");
  const copyLabel = $("#copy-label");
  copyBtn.addEventListener("click", async () => {
    const sha = $("#apk-sha").textContent.trim();
    try {
      await navigator.clipboard.writeText(sha);
      copyLabel.textContent = "Copied";
      setTimeout(() => { copyLabel.textContent = "Copy"; }, 1800);
    } catch {
      copyLabel.textContent = "Select text";
    }
  });
})();

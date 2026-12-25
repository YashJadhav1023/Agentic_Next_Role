(() => {
  // Mobile menu toggle
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Video chapters sync (with sound enabled on user click)
  const video = document.getElementById("demo-video");
  const chapters = [...document.querySelectorAll(".chapter-btn")];
  const chapterStarts = chapters.map((b) => parseFloat(b.dataset.time || "0"));

  function setActiveChapter(idx) {
    chapters.forEach((b, i) => b.classList.toggle("active", i === idx));
  }

  chapters.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      setActiveChapter(idx);
      if (video) {
        video.muted = false;
        video.currentTime = chapterStarts[idx];
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    });
  });

  if (video) {
    video.addEventListener("timeupdate", () => {
      const t = video.currentTime;
      let active = 0;
      for (let i = 0; i < chapterStarts.length; i++) {
        if (t >= chapterStarts[i] - 0.15) active = i;
      }
      setActiveChapter(active);
    });
  }

  // All 19 real Android app screenshots grouped by workflow (customer-facing copy)
  const TOUR_GROUPS = {
    discover: [
      {
        label: "Boards",
        img: "assets/images/screen-search-boards.webp",
        title: "Search five major job boards together",
        desc: "Pick any city or Remote and scan LinkedIn, Indeed, Naukri, Google Jobs, and Glassdoor in a single pass tailored to your resume.",
        auto: "Filters out unrelated titles, removes duplicate listings, and ranks every match against your uploaded resume.",
        control: "Starts in preview mode so you can inspect results and choose which boards to include.",
      },
      {
        label: "Career sites",
        img: "assets/images/screen-search-career.webp",
        title: "Find openings straight on company sites",
        desc: "Enter specific company websites or let NextRole scan employers from your contacts to catch direct roles early.",
        auto: "Reads open listings reliably, even when pages load dynamically, without losing momentum during a scan.",
        control: "Scanning only discovers jobs; nothing is submitted until you approve it.",
      },
      {
        label: "Hiring posts",
        img: "assets/images/screen-search-posts.webp",
        title: "Spot recent recruiter hiring posts",
        desc: "Pulls out real hiring posts, published recruiter contact details, and direct application links matched to your target role.",
        auto: "Screens out unrelated updates and job-seeker posts before anything reaches your list.",
        control: "Opens in preview mode with auto-apply switched off until you decide to act.",
      },
      {
        label: "HR emails",
        img: "assets/images/screen-search-hr.webp",
        title: "Discover verified recruiter contacts",
        desc: "Finds publicly listed HR contacts, checks deliverability, and tracks who you have already contacted. (Addresses blurred for privacy.)",
        auto: "Prevents repeat emails to the same company within 60 days and respects opt-outs automatically.",
        control: "Shows status and confidence beside every contact before any message goes out.",
      },
      {
        label: "Naukri alerts",
        img: "assets/images/screen-naukri-alerts.webp",
        title: "Review Naukri job alerts cleanly",
        desc: "Paste direct links from your Naukri alert emails to validate and organize them right on your phone.",
        auto: "Extracts clean job links and strips messy tracking parameters automatically.",
        control: "Never stores raw email text and never applies without your tap.",
      },
    ],
    pipeline: [
      {
        label: "Home",
        img: "assets/images/screen-home.webp",
        title: "Your entire job search on one screen",
        desc: "See whether scheduled runs are active, today's confirmed applications and emails, pending questions, and resume setup progress.",
        auto: "Updates live as searches finish or whenever NextRole needs a quick answer.",
        control: "Includes an instant Autopilot switch and pause control right at the top.",
      },
      {
        label: "All jobs",
        img: "assets/images/screen-jobs-all.webp",
        title: "Every role organized by stage",
        desc: "Filter across All, Ready, Needs Review, Drafts, Emailed, Applied, Failed, and Skipped / Closed with match scores and clear reasons.",
        auto: "Ranks each role against your resume and groups duplicate postings together.",
        control: "Search inside any stage, select roles in bulk, or review details before taking action.",
      },
      {
        label: "Ready",
        img: "assets/images/screen-jobs-ready.webp",
        title: "Focus on your strongest matches first",
        desc: "Highlights roles ready to go and flags listings that need a quick employer link check or phone finish.",
        auto: "Checks role fit, location rules, and application paths before queueing anything.",
        control: "Pick preview or live mode inside the review sheet before any form submits.",
      },
      {
        label: "Needs review",
        img: "assets/images/screen-jobs-review.webp",
        title: "Answer once, reuse safely later",
        desc: "New screening questions pause the application and appear here with the employer's exact wording so you stay accurate.",
        auto: "Saves approved answers neatly in your memory list for matching future forms.",
        control: "Visa, work authorization, legal, and salary questions are never guessed for you.",
      },
      {
        label: "Applied",
        img: "assets/images/screen-jobs-applied.webp",
        title: "Confirmed applications only",
        desc: "Shows roles where the employer portal displayed a brand-new confirmation screen after submission.",
        auto: "Prevents duplicate applications and halts follow-up cold emails once confirmed.",
        control: "Tap any row to check the recorded confirmation details.",
      },
    ],
    control: [
      {
        label: "Live runs",
        img: "assets/images/screen-runs-history.webp",
        title: "Follow every run in real time",
        desc: "Track active, finished, paused, and failed tasks with confirmed application and email totals on each card.",
        auto: "Handles multiple lightweight searches smoothly while keeping sensitive account sessions orderly.",
        control: "Cancel any queued or running task straight from the timeline.",
      },
      {
        label: "Schedule",
        img: "assets/images/screen-runs-schedule.webp",
        title: "Hands-free routines around the clock",
        desc: "Build daily or custom schedules combining board searches, hiring post scans, contact discovery, and email outreach.",
        auto: "Runs continuously in your hosted workspace during the exact hours you allow.",
        control: "Toggle, edit, pause, or trigger any schedule independently anytime.",
      },
      {
        label: "Run detail",
        img: "assets/images/screen-run-detail.webp",
        title: "Clear receipts for every cycle",
        desc: "See how many jobs were found, skipped, held for review, or completed, plus the health of your connected accounts.",
        auto: "Keeps readable summaries without exposing passwords or private keys.",
        control: "Expand any held item to see exactly why it waited.",
      },
      {
        label: "Memory & safety",
        img: "assets/images/screen-menu-memory.webp",
        title: "Saved answers and safety guardrails",
        desc: "Review your active resume, saved form answers, daily sending caps, allowed hours, and company blocklists in one place.",
        auto: "Tracks how often each saved answer is reused across future applications.",
        control: "Search every feature or pause automated runs in a single tap.",
      },
    ],
    settings: [
      {
        label: "Reports",
        img: "assets/images/screen-reports.webp",
        title: "Honest progress at a glance",
        desc: "View emails sent, confirmed applications, jobs found, HR contacts, and daily activity trends over the last 7 days.",
        auto: "Keeps preview checks strictly separate from confirmed live submissions.",
        control: "Refresh anytime to track real momentum week by week.",
      },
      {
        label: "Workspace",
        img: "assets/images/screen-settings-server.webp",
        title: "Connect to your private workspace",
        desc: "Your hosted NextRole workspace links securely to this app with built-in update notifications right in Settings. (Workspace address blurred for privacy.)",
        auto: "Verifies your connection automatically and keeps your workspace isolated.",
        control: "Disconnect, update the app, or check connection status anytime.",
      },
      {
        label: "Accounts",
        img: "assets/images/screen-linked-accounts.webp",
        title: "Choose which platforms to connect",
        desc: "See linked status for LinkedIn, Naukri, Indeed, Glassdoor, Gmail, WhatsApp, and Telegram alongside your safety policy. (Personal email blurred for privacy.)",
        auto: "Keeps sessions private inside your dedicated workspace.",
        control: "Toggle or disconnect any platform whenever you want without disturbing the rest.",
      },
      {
        label: "Preferences",
        img: "assets/images/screen-ai-keys.webp",
        title: "Flexible smart-assistant options",
        desc: "Switch preferences or update optional service keys right from Settings, with no technical setup or restarts needed.",
        auto: "Hides saved keys safely and alerts you immediately if anything needs attention.",
        control: "Bring your own optional keys or let your hosted workspace handle the defaults.",
      },
      {
        label: "Phone alerts",
        img: "assets/images/screen-phone-alerts.webp",
        title: "Instant alerts when you're needed",
        desc: "Receive timely notifications on your phone whenever NextRole hits a login screen, security check, or new application question.",
        auto: "Delivers high-priority prompts right away and retries quietly if your signal drops.",
        control: "Send a quick test alert anytime to confirm notifications arrive.",
      },
    ],
  };

  const tabBtns = [...document.querySelectorAll(".tour-tab")];
  const tourImg = document.getElementById("tour-image");
  const tourTitle = document.getElementById("tour-title");
  const tourDesc = document.getElementById("tour-desc");
  const tourAuto = document.getElementById("tour-auto");
  const tourControl = document.getElementById("tour-control");
  const tourThumbs = document.getElementById("tour-thumbs");
  const prevBtn = document.getElementById("tour-prev");
  const nextBtn = document.getElementById("tour-next");

  let activeGroup = "discover";
  let activeIdx = 0;

  function renderTour() {
    const items = TOUR_GROUPS[activeGroup];
    const item = items[activeIdx];
    tourImg.src = item.img;
    tourImg.alt = item.title;
    tourTitle.textContent = item.title;
    tourDesc.textContent = item.desc;
    tourAuto.textContent = item.auto;
    tourControl.textContent = item.control;

    tourThumbs.innerHTML = "";
    items.forEach((it, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "thumb-btn" + (idx === activeIdx ? " active" : "");
      b.setAttribute("aria-label", `Show ${it.label} screen`);
      b.innerHTML = `<img src="${it.img}" alt="" loading="lazy"><span>${it.label}</span>`;
      b.addEventListener("click", () => {
        activeIdx = idx;
        renderTour();
      });
      tourThumbs.appendChild(b);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGroup = btn.dataset.group;
      activeIdx = 0;
      tabBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      renderTour();
    });
  });

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      const len = TOUR_GROUPS[activeGroup].length;
      activeIdx = (activeIdx - 1 + len) % len;
      renderTour();
    });
    nextBtn.addEventListener("click", () => {
      const len = TOUR_GROUPS[activeGroup].length;
      activeIdx = (activeIdx + 1) % len;
      renderTour();
    });
  }

  renderTour();
})();

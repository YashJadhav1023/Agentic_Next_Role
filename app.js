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

  // Video chapters sync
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

  // All 19 real screenshots grouped by workflow
  const TOUR_GROUPS = {
    discover: [
      {
        label: "Boards",
        img: "assets/images/screen-search-boards.webp",
        title: "Search across five job boards",
        desc: "Choose any city or Remote and search LinkedIn, Indeed, Naukri, Google Jobs, and Glassdoor in one run through python-jobspy with no login required.",
        auto: "Rotates keyword and city pairs, filters out unwanted titles, deduplicates links, and scores matches against your uploaded resume.",
        control: "Runs in preview mode by default. You pick which boards to include and review results before applying.",
      },
      {
        label: "Career sites",
        img: "assets/images/screen-search-career.webp",
        title: "Scan company career pages directly",
        desc: "Enter domains like acme.com or leave empty to scan employers discovered from your contacts. Reads open roles straight from the company site.",
        auto: "Automatically falls back from Jina and Firecrawl to optional Scrapy, Obscura v0.2.9, and SSRF-pinned direct fetch when API credits run out.",
        control: "Discovery never submits applications. New roles land in your pipeline for review.",
      },
      {
        label: "Hiring posts",
        img: "assets/images/screen-search-posts.webp",
        title: "Scan LinkedIn hiring posts",
        desc: "Reads recent recruiter hiring posts, extracts published HR emails and direct apply links, and filters against your target role and location.",
        auto: "Applies regex gates before LLM extraction so job-seeker posts and non-hiring updates are dropped before reaching your list.",
        control: "Opens in preview mode with auto-apply turned off until you decide to reach out.",
      },
      {
        label: "HR emails",
        img: "assets/images/screen-search-hr.webp",
        title: "Find and verify HR contacts",
        desc: "Discovers company contacts via DuckDuckGo and public pages, checks email deliverability, and tracks which addresses were already contacted. (Email addresses blurred in this public screenshot.)",
        auto: "Enforces a 60-day cooldown per company and respects opt-outs and bounce suppression.",
        control: "Shows confidence level and sent status beside every contact before any email goes out.",
      },
      {
        label: "Naukri alerts",
        img: "assets/images/screen-naukri-alerts.webp",
        title: "Review Naukri job-alert links on phone",
        desc: "Paste direct links from your Naukri alert emails. NextRole validates them on your device so blocked datacenter IPs never get in the way.",
        auto: "Extracts direct naukri.com/job-listings links and strips tracking parameters locally.",
        control: "Never saves raw email text and never submits applications without you tapping through.",
      },
    ],
    pipeline: [
      {
        label: "Home",
        img: "assets/images/screen-home.webp",
        title: "Autopilot dashboard on one screen",
        desc: "Shows whether scheduled runs are active, today's confirmed applies and HR emails, backlog counts, resume setup progress, and pending questions.",
        auto: "Refreshes when foreground notifications arrive or when you trigger a new cycle.",
        control: "Includes an immediate Autopilot toggle and STOP control right at the top.",
      },
      {
        label: "All jobs",
        img: "assets/images/screen-jobs-all.webp",
        title: "Every discovered role in one pipeline",
        desc: "Filter across All, Ready, Needs Review, Drafts, Emailed, Applied, Failed, and Skipped / Closed with match scores and exact routing reasons.",
        auto: "Scores each posting against your active resume PDF and keeps duplicate copies linked.",
        control: "Search inside the current stage, select items in bulk, or inspect any posting before acting.",
      },
      {
        label: "Ready",
        img: "assets/images/screen-jobs-ready.webp",
        title: "Focus on roles ready to apply",
        desc: "Highlights high-match postings and flags board-only listings that still need an employer application link before automatic form filling.",
        auto: "Matches skills and checks routing rules before queueing a submission.",
        control: "You choose preview or live mode inside the review sheet before any form submits.",
      },
      {
        label: "Needs review",
        img: "assets/images/screen-jobs-review.webp",
        title: "Answer once, reuse on future forms",
        desc: "Unknown questions like compensation bands or legal consents pause the application and appear here with the exact wording requested by the employer.",
        auto: "Saves every approved answer in the memory vault so future matching forms autofill cleanly.",
        control: "Work authorization, privacy, and contractual fields are never guessed automatically.",
      },
      {
        label: "Applied",
        img: "assets/images/screen-jobs-applied.webp",
        title: "Confirmed applications only",
        desc: "Lists roles where the employer portal displayed a brand-new application confirmation message after submit.",
        auto: "Blocks duplicate submissions and halts follow-up cold emails once confirmed.",
        control: "Open any entry to verify the recorded confirmation evidence.",
      },
    ],
    control: [
      {
        label: "Live runs",
        img: "assets/images/screen-runs-history.webp",
        title: "Live execution timeline",
        desc: "Track running, finished, needs-review, and failed tasks with confirmed application and email counts on every receipt.",
        auto: "Runs up to 6 lightweight tasks in parallel while serializing tasks that share the same browser session.",
        control: "Stop any queued or active run directly from the card.",
      },
      {
        label: "Schedule",
        img: "assets/images/screen-runs-schedule.webp",
        title: "24/7 parallel alarms",
        desc: "Create time-based schedules combining board searches, hiring post scans, HR discovery, email outreach, and full autopilot cycles.",
        auto: "Executes on your server around the clock inside the send windows you choose.",
        control: "Enable, pause, edit features, or trigger Run Now on any alarm independently.",
      },
      {
        label: "Run detail",
        img: "assets/images/screen-run-detail.webp",
        title: "Clear breakdown of every cycle",
        desc: "See exactly how many jobs were discovered, skipped, held, or deferred during a run, plus linked-account health.",
        auto: "Logs structured counts without printing API keys, cookies, or private credentials.",
        control: "Expand held jobs to inspect why any posting waited.",
      },
      {
        label: "Memory & safety",
        img: "assets/images/screen-menu-memory.webp",
        title: "Saved form answers and guardrails",
        desc: "Inspect your active resume, sync Naukri, review saved form answers, toggle automated runs, configure send windows, and manage company blocklists.",
        auto: "Tracks how often each saved answer is reused across portals.",
        control: "Search all 13 feature areas or switch off automated runs in one tap.",
      },
    ],
    settings: [
      {
        label: "Reports",
        img: "assets/images/screen-reports.webp",
        title: "Honest progress reporting",
        desc: "View total emails sent, confirmed applications, jobs found, HR contacts, daily activity bars, and hands-free completion counts.",
        auto: "Separates previews from live confirmed submissions so metrics stay grounded.",
        control: "Refresh anytime to inspect your last 7 days of activity.",
      },
      {
        label: "Server link",
        img: "assets/images/screen-settings-server.webp",
        title: "Connect to your own server",
        desc: "Point the app at your HTTPS server URL and 32+ character bearer token, check app updates, and verify running commit hashes. (Server address blurred in this public screenshot.)",
        auto: "Checks the server health endpoint and locks out repeated bad tokens automatically.",
        control: "Keep your server private — the app never depends on a third-party SaaS account.",
      },
      {
        label: "Accounts",
        img: "assets/images/screen-linked-accounts.webp",
        title: "Manage linked platforms",
        desc: "See status for LinkedIn, Naukri (Phone Apply), Indeed, Glassdoor, Gmail, WhatsApp, and Telegram plus the full operational safety policy. (Gmail address blurred in this public screenshot.)",
        auto: "Stores sessions inside your server volume with strict file permissions.",
        control: "Disconnect or toggle any platform without affecting the rest of the pipeline.",
      },
      {
        label: "AI keys",
        img: "assets/images/screen-ai-keys.webp",
        title: "Swap API keys straight from the app",
        desc: "Replace your Groq/OpenAI, Firecrawl, or Jina Reader key in seconds when a provider runs out of credits — clearing its cooldown automatically.",
        auto: "Masks saved keys on the server and sends cooldown alerts instead of hammering dead keys.",
        control: "Run completely keyless with local Ollama and direct fallback when you prefer.",
      },
      {
        label: "Phone alerts",
        img: "assets/images/screen-phone-alerts.webp",
        title: "Instant push alerts on your phone",
        desc: "Get notified via ntfy, Telegram, and Firebase Cloud Messaging whenever the bot needs a login, security check, or one-time answer.",
        auto: "Retains urgent priority delivery and retries transient registration failures cleanly.",
        control: "Trigger a test alert anytime to confirm channels are reaching your phone.",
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

  // Interactive fallback simulator (grounded in PR #93)
  const SCENARIOS = {
    credits: {
      nodes: [
        { label: "Firecrawl (402 cooldown)", cls: "skipped" },
        { label: "Jina Reader (if keyed)", cls: "" },
        { label: "Scrapy (if installed)", cls: "" },
        { label: "Obscura v0.2.9", cls: "active-lane" },
        { label: "Direct SSRF-pinned", cls: "" },
      ],
      text: "Instead of aborting the run when Firecrawl runs out of credits, career_scan puts the key on cooldown, records a warning, and keeps scanning through available local providers until you swap the key in Settings.",
    },
    spa: {
      nodes: [
        { label: "Static HTML / Scrapy (empty SPA)", cls: "skipped" },
        { label: "Obscura fetch --proxy", cls: "active-lane" },
        { label: "JSON-LD & markdown parser", cls: "" },
      ],
      text: "When a React or Next.js career site returns thin HTML, NextRole runs a short-lived non-stealth Obscura fetch through an ephemeral loopback proxy that blocks private IPs and pins each TCP socket to the validated public IP.",
    },
    workday: {
      nodes: [
        { label: "Obscura CDP (skipped)", cls: "skipped" },
        { label: "chromium-headless-shell", cls: "active-lane" },
        { label: "Closed immediately (0 MB idle)", cls: "" },
      ],
      text: "Workday, iCIMS, SuccessFactors, SmartRecruiters, and Google Forms route straight to on-demand headless Chromium with memory-saver flags. Any recoverable non-submission Obscura failure on other portals also retries once in Chromium.",
    },
    captcha: {
      nodes: [
        { label: "Headless pass (paused)", cls: "skipped" },
        { label: "Phone alert sent", cls: "" },
        { label: "In-app Remote View / noVNC", cls: "active-lane" },
      ],
      text: "NextRole never tries to bypass CAPTCHAs or login walls. It opens a single authenticated waiting session, streams live frames to your phone (disabling inputs until a frame renders), and surfaces noVNC if loading stalls past 8 seconds.",
    },
  };

  const scenBtns = [...document.querySelectorAll(".scenario-btn")];
  const chainEl = document.getElementById("route-chain");
  const explainEl = document.getElementById("route-explain");

  function renderScenario(key) {
    const data = SCENARIOS[key];
    if (!data || !chainEl || !explainEl) return;
    chainEl.innerHTML = data.nodes
      .map((n, i) => {
        const arrow = i > 0 ? `<span class="route-arrow" aria-hidden="true">→</span>` : "";
        return `<span class="route-step">${arrow}<span class="route-node ${n.cls}">${n.label}</span></span>`;
      })
      .join("");
    explainEl.textContent = data.text;
  }

  scenBtns.forEach((b) => {
    b.addEventListener("click", () => {
      scenBtns.forEach((x) => x.classList.toggle("active", x === b));
      renderScenario(b.dataset.scenario);
    });
  });
  renderScenario("credits");

  // Copy quick-start commands
  const copyBtn = document.getElementById("copy-cmd");
  const codeEl = document.getElementById("setup-code");
  if (copyBtn && codeEl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(codeEl.textContent.trim());
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = prev), 1800);
      } catch {
        copyBtn.textContent = "Select & copy";
      }
    });
  }
})();

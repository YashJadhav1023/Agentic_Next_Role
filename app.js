(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("#site-header");
  const nav = $("#site-nav");
  const menu = $(".menu-toggle");
  const links = all("a", nav);
  const sections = links.map(link => $(link.hash));

  function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    setMenu(open);
    if (open) links[0].focus();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (nav.classList.contains("open") && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!header.contains(event.target) && nav.classList.contains("open")) setMenu(false);
  });
  matchMedia("(max-width: 940px)").addEventListener("change", () => setMenu(false));
  let frame;
  function markLocation() {
    frame = null;
    header.classList.toggle("solid", scrollY > 16);
    const line = header.offsetHeight + 36;
    sections.forEach((section, i) => {
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= line && bottom > line) links[i].setAttribute("aria-current", "location");
      else links[i].removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(markLocation);
  }, { passive: true });
  markLocation();

  const chart = $(".chart");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        chart.classList.add("in-view");
        observer.disconnect();
      }
    }, { threshold: .25 });
    observer.observe(chart);
  }

  const video = $("#demo-video");
  const chapters = all(".chapter-btn");
  const speed = $("#speed");
  const cover = $(".play-cover");
  const message = $("#video-message");
  let activeChapter = -1;
  function syncChapters() {
    const index = chapters.reduce((active, button, i) =>
      video.currentTime + .015 >= Number(button.dataset.time) ? i : active, 0);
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
  async function play(time) {
    message.textContent = "";
    try {
      if (time !== undefined) video.currentTime = time;
      await video.play();
    } catch (error) {
      if (error.name !== "AbortError") {
        message.textContent = "Playback couldn’t start. Try the player controls or reload the page.";
        cover.hidden = true;
      }
    }
  }
  cover.addEventListener("click", () => {
    play();
    video.focus({ preventScroll: true });
  });
  all(".watch").forEach(link => link.addEventListener("click", event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) play();
  }));
  chapters.forEach(button => button.addEventListener("click", () => {
    play(Number(button.dataset.time));
    const rect = video.getBoundingClientRect();
    if (rect.top < header.offsetHeight || rect.bottom > innerHeight) {
      video.scrollIntoView({ block: "center" });
    }
  }));
  speed.addEventListener("change", () => {
    video.defaultPlaybackRate = video.playbackRate = Number(speed.value);
  });
  video.addEventListener("ratechange", () => {
    const value = String(video.playbackRate);
    if (![...speed.options].some(option => option.value === value)) {
      speed.add(new Option(value + "×", value));
    }
    speed.value = value;
  });
  video.addEventListener("play", () => {
    cover.hidden = true;
    message.textContent = "";
  });
  video.addEventListener("ended", () => { cover.hidden = false; });
  video.addEventListener("error", () => {
    message.textContent = "The demo couldn’t load. Check your connection and reload the page.";
    cover.hidden = true;
  });
  video.addEventListener("timeupdate", syncChapters);
  video.addEventListener("seeked", syncChapters);
  syncChapters();

  // Keep the actual captures and their descriptions together.
  const groups = {
    discover: [
      ["search-boards", "Boards", "Search across five job boards",
        "Pick a city or search for remote work across LinkedIn, Indeed, Naukri, Google Jobs and Glassdoor.",
        "Filters unrelated titles, groups duplicates and ranks matches against your resume.",
        "Choose which boards to include. Preview the results before applying."],
      ["search-career", "Career sites", "Look on company sites",
        "Check employers’ career pages for openings that match your search.",
        "Collects listings from company sites and adds them to your jobs list.",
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
        "Filter by stage, select several jobs together or open a single role."],
      ["jobs-ready", "Ready", "Review your strongest matches",
        "See which roles are ready and which still need an employer link or a step on your phone.",
        "Checks role fit, location and available application routes.",
        "Review the job and choose between a preview and a live submission."],
      ["jobs-review", "Needs review", "Answer a new question",
        "Read the employer’s wording before you respond.",
        "Pauses the application and keeps approved answers for similar forms.",
        "Supply your own salary, visa and work eligibility answers."],
      ["jobs-applied", "Applied", "Check the confirmation",
        "See the jobs where the employer confirmed your application.",
        "Records the confirmation to help avoid a second application or follow-up email.",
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
        "Find your active resume, form answers, sending limits and blocked companies.",
        "Tracks how often an approved answer is reused.",
        "Check your limits, search settings or pause automated runs."]
    ],
    settings: [
      ["reports", "Reports", "See the week in numbers",
        "Review jobs found, recruiter emails and confirmed applications.",
        "Separates previews from live submissions.",
        "Refresh the report to check activity over the last seven days."],
      ["settings-server", "Workspace", "Connect your private workspace",
        "Enter the connection details for the workspace we manage for you.",
        "Checks your connection and lets you know about updates.",
        "Check the connection, update or disconnect the app."],
      ["linked-accounts", "Accounts", "Choose linked accounts",
        "Check the status of your job boards, email and messaging accounts.",
        "Shows which accounts are linked and which need attention.",
        "Connect or disconnect each platform separately."],
      ["ai-keys", "Preferences", "Review assistant preferences",
        "Find your assistant settings and application limits together.",
        "Uses your workspace defaults and hides saved credentials.",
        "Check the safety policy and adjust your preferences."],
      ["phone-alerts", "Phone alerts", "Know when to step in",
        "Get an alert for a sign-in, security check or new application question.",
        "Sends a prompt to your phone when a task needs your attention.",
        "Set up notifications and test them from the app."]
    ]
  };

  const screens = Object.values(groups).flat();
  const path = key => "assets/images/screen-" + key + ".webp?v=2";
  const viewer = $("#viewer");
  const viewerImage = $("img", viewer);
  function enlarge(src, title) {
    viewerImage.src = src;
    viewerImage.alt = title;
    $("#viewer-title").textContent = title;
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

  function changeImage(img, key, alt) {
    const next = path(key);
    img.alt = alt;
    if (img.getAttribute("src") === next) return;
    img.onload = () => {
      if (!reducedMotion.matches) {
        img.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 280 });
      }
    };
    img.src = next;
  }

  const stage = $(".showcase");
  const device = $(".device");
  const motion = $(".device-motion");
  const heroImage = $("img", device);
  const previews = all(".preview");
  previews.forEach(button => button.addEventListener("click", () => {
    const key = button.getAttribute("aria-pressed") === "true" ? "home" : button.dataset.screen;
    const [, label, title] = screens.find(([id]) => id === key);
    previews.forEach(item => item.setAttribute("aria-pressed", String(item.dataset.screen === key)));
    device.dataset.screen = key;
    device.setAttribute("aria-label", "Enlarge the " + label + " screen");
    stage.classList.toggle("selected", key !== "home");
    changeImage(heroImage, key, title);
  }));
  device.addEventListener("click", () => enlarge(heroImage.src, heroImage.alt));
  stage.addEventListener("pointermove", event => {
    if (reducedMotion.matches || event.pointerType !== "mouse") return;
    const box = stage.getBoundingClientRect();
    motion.style.setProperty("--dx", ((event.clientX - box.left) / box.width - .5) * 20 + "px");
    motion.style.setProperty("--dy", ((event.clientY - box.top) / box.height - .5) * 20 + "px");
  });
  stage.addEventListener("pointerleave", () => {
    motion.style.removeProperty("--dx");
    motion.style.removeProperty("--dy");
  });

  const tabs = all(".tour-tab");
  const thumbs = $("#tour-thumbs");
  const tourImage = $("#tour-image");
  const stagePanel = $("#tour-stage");
  const lastScreen = new Map();
  let current = 0;
  let group;
  function showScreen(index) {
    current = (index + screens.length) % screens.length;
    const data = screens[current];
    const [key, label, title, desc, auto, control] = data;
    const next = Object.keys(groups).find(name => groups[name].includes(data));
    lastScreen.set(next, current);
    if (group !== next) {
      group = next;
      tabs.forEach(tab => {
        const selected = tab.dataset.group === group;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected) stagePanel.setAttribute("aria-labelledby", tab.id);
      });
      thumbs.replaceChildren(...groups[group].map(item => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "thumb-btn";
        const mini = new Image();
        mini.loading = "lazy";
        mini.alt = "";
        mini.src = path(item[0]);
        button.append(mini, item[1]);
        button.addEventListener("click", () => showScreen(screens.indexOf(item)));
        return button;
      }));
    }
    all("button", thumbs).forEach((button, i) => {
      const selected = groups[group][i] === data;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("active", selected);
    });
    changeImage(tourImage, key, title);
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
  const zoom = $(".tour-zoom");
  zoom.addEventListener("click", () => enlarge(tourImage.src, tourImage.alt));
  let touch;
  let swiped = false;
  zoom.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
    swiped = false;
  }, { passive: true });
  zoom.addEventListener("touchend", event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      swiped = true;
      showScreen(current + (dx > 0 ? -1 : 1));
    }
    touch = null;
  }, { passive: true });
  zoom.addEventListener("click", event => {
    if (swiped && event.detail) event.stopImmediatePropagation();
    swiped = false;
  }, true);
  showScreen(0);
})();

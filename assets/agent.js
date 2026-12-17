/* Local demonstration only. No firmware, hardware, agent or network service is accessed. */
(() => {
  "use strict";

  const menu = document.querySelector(".nav-toggle");
  const navigation = document.querySelector("#navigation");
  const compact = matchMedia("(max-width: 57rem)");
  function showMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.querySelector("span").textContent = open ? "Close" : "Menu";
    menu.querySelector("path").setAttribute("d", open ? "M4 4l14 14M4 18 18 4" : "M2 7h18M2 15h18");
  }
  menu.hidden = false;
  menu.addEventListener("click", () => showMenu(menu.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", event => {
    if (event.target.closest("a")) showMenu(false);
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) showMenu(false);
  });
  document.querySelector(".site-header").addEventListener("focusout", event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) showMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      showMenu(false);
      menu.focus();
    }
  });
  compact.addEventListener("change", () => showMenu(false));

  // A fixed input for the first three builds, then two independent checks on build 03.
  const results = [
    {
      build: "01", label: "Baseline", input: "100-step walk", count: 87,
      message: "The watch counted 87 of 100 steps. I’ll adjust the algorithm and replay the same walk."
    },
    {
      build: "02", label: "Retest", input: "100-step walk", count: 96,
      message: "The watch counted 96 of 100 steps. I’ll refine the algorithm and repeat the test."
    },
    {
      build: "03", label: "Retest", input: "100-step walk", count: 100,
      message: "The watch counted all 100 steps. I’ll try a slower walk with the same firmware."
    },
    {
      build: "03", label: "Slower walk", input: "50-step walk", count: 50,
      message: "The watch counted all 50 steps. I’ll check that it counts zero at rest."
    },
    {
      build: "03", label: "At rest", input: "No motion", count: 0,
      message: "Zero steps at rest. Both walks and the rest test passed. Build 03 is ready for review."
    }
  ];
  const bench = document.querySelector(".bench");
  const watch = bench.querySelector("#watch-face");
  const play = bench.querySelector(".bench-play");
  const steps = bench.querySelector(".bench-steps");
  const trace = bench.querySelector(".trace-path");
  const pulse = bench.querySelector(".trace-light");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const last = results.length - 1;
  let position = 0;
  let running = false;
  let timeout;
  let userStarted = false;
  let stageStarted = 0;
  const duration = 3900;
  bench.style.setProperty("--stage-time", duration + "ms");
  let remaining = duration;

  function watchImage(result) {
    return "./assets/agent/watch-" + result.count + ".webp";
  }

  // The trace is a diagram. It illustrates repeated samples and a change in cadence.
  function plot(result) {
    let d = "";
    const cycles = result.count === 50 ? 3.4 : 5.6;
    for (let x = 0; x <= 220; x++) {
      const a = x / 220 * 2 * Math.PI * cycles;
      const signal = 15 * Math.sin(a) + 6 * Math.sin(a * 2 + .2) + 5 * Math.sin(a * 3 - .9);
      const y = result.count ? 33 - signal * (1 + .12 * Math.cos(.43 * a)) : 33;
      d += (x ? "L" : "M") + x + " " + y.toFixed(2);
    }
    trace.setAttribute("d", d);
    pulse.setAttribute("d", d);
  }
  function controls() {
    bench.toggleAttribute("data-playing", running);
    bench.toggleAttribute("data-ended", position === last);
    play.querySelector("span").textContent = position === last ? "Replay demo"
      : reduced.matches ? "Next agent action"
      : running ? "Pause demo" : userStarted ? "Resume demo" : "Watch the agent work";
  }
  function showResult(index) {
    position = index;
    remaining = duration;
    const result = results[index];
    watch.src = watchImage(result);
    watch.alt = "Smartwatch showing " + result.count + " steps";
    bench.querySelector("#walk-name").textContent = result.input;
    bench.querySelector("#bench-build").textContent = "Build " + result.build + " · " + result.label;
    bench.querySelector("#bench-verdict").textContent = result.message;
    plot(result);
    Array.from(steps.children).forEach((button, i) => {
      button.toggleAttribute("data-past", i < position);
      if (i === position) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    controls();
  }
  function pause() {
    if (!running) return;
    clearTimeout(timeout);
    remaining = Math.max(100, remaining - (performance.now() - stageStarted));
    running = false;
    controls();
  }
  function run() {
    bench.style.setProperty("--stage-delay", (remaining - duration) + "ms");
    stageStarted = performance.now();
    running = true;
    controls();
    timeout = setTimeout(() => {
      if (position === last - 1) running = false;
      showResult(position + 1);
      if (running) run();
    }, remaining);
  }
  for (const [index, result] of results.entries()) {
    const step = document.createElement("button");
    step.type = "button";
    step.title = "Run " + (index + 1) + " of " + results.length + ", build " + result.build +
      ", " + result.input + ", " + result.count + " steps counted";
    step.setAttribute("aria-label", step.title);
    step.addEventListener("click", () => {
      pause();
      userStarted = index !== 0;
      showResult(index);
    });
    steps.append(step);
  }
  play.addEventListener("click", () => {
    if (running) return pause();
    userStarted = true;
    if (reduced.matches) {
      showResult((position + 1) % results.length);
      return;
    }
    if (position === last) showResult(0);
    run();
  });
  showResult(0);
  bench.querySelector(".bench-controls").hidden = false;
  reduced.addEventListener("change", () => { pause(); controls(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("pagehide", pause);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) pause();
        else if (!bench.hasAttribute("data-loaded")) {
          bench.toggleAttribute("data-loaded", true);
          results.slice(1).forEach(item => { new Image().src = watchImage(item); });
        }
      }
    });
    observer.observe(bench);
  }

  const dialog = document.querySelector(".film-dialog");
  const film = dialog.querySelector("video");
  const link = document.querySelector(".film-link");
  if (typeof dialog.showModal !== "function") return;
  link.setAttribute("aria-haspopup", "dialog");
  // A local caption blob avoids file-origin restrictions when index.html is opened directly.
  const captions = document.querySelector("#film-captions").textContent.trim() + "\n\n";
  const captionURL = URL.createObjectURL(new Blob([captions], {type: "text/vtt"}));
  const track = film.querySelector("track");
  const cc = dialog.querySelector(".film-cc");
  track.src = captionURL;
  function syncCaptions() {
    cc.setAttribute("aria-pressed", String(track.track.mode === "showing"));
  }
  cc.addEventListener("click", () => {
    track.track.mode = track.track.mode === "showing" ? "disabled" : "showing";
    syncCaptions();
  });
  film.textTracks.addEventListener("change", syncCaptions);
  syncCaptions();
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    pause();
    dialog.showModal();
    if (film.ended) film.currentTime = 0;
    film.play().catch(() => { /* Native controls remain available. */ });
  });
  dialog.querySelector(".film-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    film.pause();
    link.focus({preventScroll: true});
  });
  window.addEventListener("pagehide", () => film.pause());
})();

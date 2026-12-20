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

  // Simulated agent feedback. The times are from the recording shown in the film.
  const bench = document.querySelector(".bench");
  const verdict = bench.querySelector("#bench-verdict");
  const output = bench.querySelector(".bench-output");
  const icon = output.querySelector("path");
  const action = bench.querySelector(".bench-play");
  const actionText = action.querySelector("span");
  const sweep = bench.querySelector("#played-motion rect");
  const events = [...bench.querySelectorAll("figcaption span")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const times = [620, 2150, 3680, 5220];
  const duration = 5750;
  const original = verdict.textContent;
  const originalIcon = icon.getAttribute("d");
  const replayIcon = action.querySelector("path").getAttribute("d");
  let frame = 0;
  let elapsed = 0;
  let start;
  let previousEvent = -1;
  let playing = false;

  function setAction(text, path = replayIcon) {
    actionText.textContent = text;
    action.querySelector("path").setAttribute("d", path);
  }

  function compare(passed) {
    cancelAnimationFrame(frame);
    playing = false;
    previousEvent = -1;
    elapsed = 0;
    bench.dataset.state = passed ? "passed" : "original";
    icon.setAttribute("d", passed ? "M6.5 10l2.5 2.6 4.7-5.4" : originalIcon);
    output.querySelector("span").textContent = passed ? "3 shots counted" : "4 shots counted";
    verdict.textContent = passed
      ? "I replayed the same recording. The updated tracker counted all three shots and ignored the bump."
      : original;
    sweep.setAttribute("width", "460");
    events.forEach(event => event.classList.remove("pending"));
    setAction(passed ? "Show original" : "Test the fix");
  }

  function draw(now) {
    elapsed = Math.max(0, now - start);
    if (elapsed >= duration) return compare(true);
    sweep.setAttribute("width", 460 * elapsed / duration);
    const index = times.filter(time => time <= elapsed).length;
    if (index !== previousEvent) {
      previousEvent = index;
      events.forEach((event, i) => event.classList.toggle("pending", i >= index));
      const count = Math.min(index, 3);
      output.querySelector("span").textContent = count + (count === 1 ? " shot" : " shots") + " counted";
    }
    frame = requestAnimationFrame(draw);
  }

  function pause() {
    if (!playing) return;
    cancelAnimationFrame(frame);
    playing = false;
    setAction("Resume test", "M6 4l9 6-9 6Z");
  }

  action.hidden = false;
  action.addEventListener("click", () => {
    if (playing) return pause();
    if (bench.dataset.state === "passed") return compare(false);
    if (reduced.matches) return compare(true);
    bench.dataset.state = "testing";
    verdict.textContent = "I’ve updated the firmware. I’m replaying the three shots and the bump on the tracker.";
    icon.setAttribute("d", "M10 5v5l3 2");
    setAction("Pause test", "M7 4v12M13 4v12");
    playing = true;
    start = performance.now() - elapsed;
    draw(performance.now());
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches && bench.dataset.state === "testing") compare(true);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("pagehide", pause);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) pause();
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

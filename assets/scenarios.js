/* The HTML posters link directly to the films, even without scripting. */
(() => {
  "use strict";

  const gallery = document.querySelector(".case-gallery");
  const template = document.querySelector("#case-player");
  if (!gallery || !template || !("IntersectionObserver" in window)) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 62rem) and (min-height: 36rem) and (max-aspect-ratio: 12/5)");
  const connection = navigator.connection;
  let current;
  let near = false;
  let userPaused = false;
  let timer = 0;
  let scheduledY = 0;
  let frame = 0;

  function setLabel(button, text) {
    button.title = text;
    button.setAttribute("aria-label", text);
  }

  function makePlayer(article) {
    const media = article.querySelector(".case-media");
    const source = media.querySelector("a");
    const poster = source.querySelector("img");
    const url = source.href;
    const copy = article.querySelector(".case-copy");
    source.replaceWith(template.content.cloneNode(true));
    const video = media.querySelector("video");
    const play = media.querySelector(".case-play");
    const expand = media.querySelector(".case-expand");
    const item = { article, copy, media, video, url };

    video.muted = true;
    video.setAttribute("aria-label", poster.alt);
    poster.alt = "";
    video.after(poster);
    function updateButton() {
      play.toggleAttribute("data-playing", !video.paused);
      setLabel(play, video.paused ? "Play simulation" : "Pause simulation");
    }
    function toggle() {
      activate(item);
      clearTimeout(timer);
      timer = 0;
      if (video.paused) {
        userPaused = false;
        start(item);
      } else {
        userPaused = true;
        video.pause();
      }
    }

    play.addEventListener("click", toggle);
    video.addEventListener("click", toggle);
    video.addEventListener("play", updateButton);
    video.addEventListener("pause", updateButton);
    video.addEventListener("playing", () => { poster.hidden = true; });
    video.addEventListener("error", () => {
      video.pause();
      poster.hidden = false;
      poster.alt = video.getAttribute("aria-label");
      source.append(poster);
      media.replaceChildren(source);
    }, { once: true });

    if (document.fullscreenEnabled && media.requestFullscreen) {
      expand.addEventListener("click", async () => {
        activate(item);
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await media.requestFullscreen();
        } catch {
          window.open(url, "_blank", "noopener");
        }
      });
      media.addEventListener("fullscreenchange", () => {
        setLabel(expand, document.fullscreenElement === media ? "Exit fullscreen" : "Enter fullscreen");
        schedule();
      });
    } else {
      setLabel(expand, "Open full-size video");
      expand.addEventListener("click", () => {
        video.pause();
        window.open(url, "_blank", "noopener");
      });
    }
    return item;
  }

  const items = Array.from(gallery.querySelectorAll(".use-case"), makePlayer);

  function activate(next) {
    if (next === current) return;
    clearTimeout(timer);
    timer = 0;
    current?.video.pause();
    current = next;
    for (const item of items) {
      const active = item === next;
      item.article.classList.toggle("is-current", active);
      item.media.inert = gallery.classList.contains("is-guided") && !active;
    }
  }

  function start(item) {
    const video = item.video;
    if (!video.isConnected) return;
    // Defer even assigning the source until the film will actually play.
    if (!video.src) video.src = item.url;
    video.play().catch(error => {
      // An interrupted play is normal if the reader scrolls to another section.
      if (error.name === "NotAllowedError") userPaused = true;
    });
  }

  function stop() {
    clearTimeout(timer);
    timer = 0;
    current?.video.pause();
  }

  // One layout read per chapter per scroll frame, only near this section.
  // No scroll interception, continuous animation loop or video seeking on scroll.
  function sync() {
    frame = 0;
    if (!near || document.hidden) return stop();
    const guided = gallery.classList.contains("is-guided");
    const center = innerHeight / 2;
    let next = current;
    let best = Infinity;
    for (const item of items) {
      const rect = (guided ? item.copy : item.media).getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - center);
      if (distance < best) {
        next = item;
        best = distance;
      }
    }
    if (document.fullscreenElement) {
      next = items.find(item => item.media === document.fullscreenElement) || next;
    }
    const bounds = next.media.getBoundingClientRect();
    const visible = Math.min(innerHeight, bounds.bottom) - Math.max(0, bounds.top);
    activate(next);
    if (visible < Math.min(bounds.height, innerHeight) * .36) return stop();
    if (reduce.matches || connection?.saveData || userPaused || !next.video.paused || !next.video.isConnected) return;
    // Let a slow scroll play through. Defer loading during fast scrolling or anchor jumps.
    if (timer && Math.abs(scrollY - scheduledY) < innerHeight * .15) return;
    clearTimeout(timer);
    scheduledY = scrollY;
    timer = setTimeout(() => {
      timer = 0;
      start(next);
    }, 180);
  }

  function schedule() {
    if (!frame && near) frame = requestAnimationFrame(sync);
  }
  function layout() {
    const guided = desktop.matches && !reduce.matches && CSS.supports("width", "1cqw");
    gallery.classList.toggle("is-guided", guided);
    for (const item of items) item.media.inert = guided && item !== current;
    schedule();
  }
  function motionChanged() {
    stop();
    layout();
  }
  const proximity = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    if (near) {
      window.addEventListener("scroll", schedule, { passive: true });
      schedule();
    } else {
      window.removeEventListener("scroll", schedule);
      stop();
    }
  }, { rootMargin: "120px 0px" });

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("has-entered");
      reveal.unobserve(entry.target);
    }
  });
  for (const item of items) reveal.observe(item.copy);
  activate(items[0]);
  layout();
  proximity.observe(gallery);
  window.addEventListener("resize", layout);
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", schedule);
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : schedule());
  reduce.addEventListener("change", motionChanged);
  connection?.addEventListener("change", motionChanged);
})();

(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const root = document.documentElement;
  const hero = $(".hero");
  const bar = $(".bar");
  const progress = $(".progress");
  const topBtn = $(".top");
  const burger = $(".burger");
  const menu = $("#menu");

  // Hero entrance: one choreographed moment after fonts are ready
  const start = () => hero && hero.classList.add("loaded");
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(start);
  } else start();

  // Scroll state (progress bar, header, back-to-top)
  let ticking = false;
  const onScroll = () => {
    const max = root.scrollHeight - root.clientHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    if (bar) bar.classList.toggle("solid", window.scrollY > 40);
    if (topBtn) topBtn.classList.toggle("show", window.scrollY > 600);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (topBtn) topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    const h = $("#home"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  });

  // Active nav link
  const links = $$("#menu a");
  const sections = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.id === "home") { links.forEach(a => { a.classList.remove("active"); a.removeAttribute("aria-current"); }); return; }
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + e.target.id;
        a.classList.toggle("active", on);
        on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      });
    }), { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
    if (hero) spy.observe(hero);
  }

  // Mobile menu
  if (burger && menu) {
    const set = open => {
      menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    links.forEach(a => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { set(false); burger.focus(); } });
    addEventListener("resize", () => { if (innerWidth > 820) set(false); });
    // Keep hidden mobile links out of the tab order
    const sync = () => links.forEach(a => a.tabIndex = (innerWidth <= 820 && !menu.classList.contains("open")) ? -1 : 0);
    sync(); addEventListener("resize", sync); burger.addEventListener("click", sync);
    links.forEach(a => a.addEventListener("click", () => setTimeout(sync)));
    addEventListener("keydown", e => { if (e.key === "Escape") setTimeout(sync); });
  }

  // Reveal on scroll (falls back to visible if unsupported)
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add("in"));

  if (reduce || !finePointer) return;

  // Cursor-responsive hero depth
  if (hero) {
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      root.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3) * 2);
      root.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3) * 2);
    });
    hero.addEventListener("pointerleave", () => { root.style.setProperty("--mx", 0); root.style.setProperty("--my", 0); });
  }

  // Custom cursor ring (system cursor stays visible)
  const ring = $(".cursor");
  if (ring) {
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      ring.style.transform = `translate(${cx}px,${cy}px)`;
      raf = (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; ring.classList.add("on"); if (!raf) raf = requestAnimationFrame(loop); });
    document.addEventListener("mouseleave", () => ring.classList.remove("on"));
    $$("a,button,input,textarea").forEach(el => {
      el.addEventListener("mouseenter", () => ring.classList.add("big"));
      el.addEventListener("mouseleave", () => ring.classList.remove("big"));
    });
  }

  // Subtle magnetic buttons
  $$("[data-magnet]").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();

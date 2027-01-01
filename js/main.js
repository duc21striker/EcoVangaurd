/* ============================================================
   ECO-VANGUARD — motion engine
   Everything reacts to scroll: progress bar, parallax layers,
   reveal-on-scroll, counters, word-by-word hero text, marquee.
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll progress bar ---------- */
  const progress = document.querySelector(".scroll-progress");
  function updateProgress() {
    if (!progress) return;
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    progress.style.width = pct + "%";
  }

  /* ---------- Nav shrink on scroll ---------- */
  const nav = document.querySelector(".nav");
  function updateNav() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }

  /* ---------- Back-to-top ---------- */
  const toTop = document.querySelector(".to-top");
  function updateToTop() {
    if (toTop) toTop.classList.toggle("show", window.scrollY > 600);
  }
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Parallax (data-speed: negative = slower/opposite) ---------- */
  const parallaxEls = [...document.querySelectorAll("[data-speed]")];
  function updateParallax() {
    const vh = window.innerHeight;
    for (const el of parallaxEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const speed = parseFloat(el.dataset.speed) || 0.2;
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  }

  /* ---------- Single rAF scroll loop ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      updateNav();
      updateToTop();
      if (!prefersReduced) updateParallax();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  const revealables = document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Animated counters ---------- */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.count || "0");
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const dur = 1800;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = (el.dataset.prefix || "") + Number(el.dataset.count).toLocaleString() + (el.dataset.suffix || "")));
  }

  /* ---------- Progress bars (goals page) ---------- */
  const bars = document.querySelectorAll(".progress-fill[data-width]");
  if ("IntersectionObserver" in window) {
    const bio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.width = e.target.dataset.width + "%";
          bio.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    bars.forEach((b) => bio.observe(b));
  } else {
    bars.forEach((b) => (b.style.width = b.dataset.width + "%"));
  }

  /* ---------- Hero word-by-word entrance ---------- */
  document.querySelectorAll("[data-words]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const span = document.createElement("span");
      span.style.display = "inline-block";
      span.style.opacity = "0";
      span.style.transform = "translateY(38px) rotate(4deg)";
      span.style.transition = `opacity .7s cubic-bezier(.22,1,.36,1) ${i * 0.09}s, transform .7s cubic-bezier(.22,1,.36,1) ${i * 0.09}s`;
      span.textContent = w;
      el.appendChild(span);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          span.style.opacity = "1";
          span.style.transform = "none";
        })
      );
    });
  });

  /* ---------- Floating leaves generator ---------- */
  const leafHost = document.querySelector("[data-leaves]");
  if (leafHost && !prefersReduced) {
    const LEAF = `<svg viewBox="0 0 24 24" fill="none"><path d="M21 3C10 3 3 9 3 17c0 1.5.4 3 1 4 5-8 9-10 13-11-4 3-8 6-11 13 8 1 15-5 15-15 0-2 0-4 0-5z" fill="#4caf6e"/></svg>`;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement("div");
      d.className = "leaf";
      const size = 14 + Math.random() * 22;
      d.style.left = Math.random() * 100 + "%";
      d.style.width = size + "px";
      d.style.height = size + "px";
      d.style.animationDuration = 9 + Math.random() * 14 + "s";
      d.style.animationDelay = -Math.random() * 20 + "s";
      d.innerHTML = LEAF;
      leafHost.appendChild(d);
    }
  }

  /* ---------- Cursor glow ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !prefersReduced) {
    let gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
    window.addEventListener("mousemove", (e) => { gx = e.clientX; gy = e.clientY; }, { passive: true });
    (function follow() {
      cx += (gx - cx) * 0.08;
      cy += (gy - cy) * 0.08;
      glow.style.left = cx + "px";
      glow.style.top = cy + "px";
      requestAnimationFrame(follow);
    })();
  } else if (glow) {
    glow.style.display = "none";
  }

  /* ---------- Tilt on hero card ---------- */
  const tilt = document.querySelector("[data-tilt]");
  if (tilt && window.matchMedia("(pointer: fine)").matches && !prefersReduced) {
    const wrap = tilt.parentElement;
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
    });
    wrap.addEventListener("mouseleave", () => (tilt.style.transform = ""));
  }

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));
  }

  /* ---------- Active nav link by page ---------- */
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === page || (page === "" && href === "index.html")) a.classList.add("active");
  });

  /* ---------- Contact form (demo handler) ---------- */
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = document.querySelector(".form-ok");
      if (ok) { ok.style.display = "block"; ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
      form.reset();
    });
  }

  /* ---------- Leaflet GIS map (homepage) ---------- */
  const mapEl = document.getElementById("treeMap");
  if (mapEl && window.L) {
    // Planting sites across the two cities
    const sites = [
      {
        name: "Obafemi Owode, Ogun State",
        coords: [7.1833, 3.1500],
        trees: 120,
        species: "Mahogany, Iroko, Palm",
        note: "Community school belt — 120 seedlings planted with local volunteers."
      },
      {
        name: "Saki, Oyo State",
        coords: [8.6803, 3.4619],
        trees: 80,
        species: "Neem, Mango, Teak",
        note: "Riverbank erosion buffer — 80 trees along the Saki river corridor."
      }
    ];

    const map = L.map("treeMap", { scrollWheelZoom: false, zoomControl: true }).setView([7.95, 3.3], 7);

    // Dark cartographic basemap (CARTO dark matter = GIS look)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19
    }).addTo(map);

    // Faint graticule-style grid overlay for the "survey map" feel
    const gridStyle = { color: "#8fd694", weight: 0.5, opacity: 0.18, interactive: false };
    for (let lat = 4; lat <= 14; lat += 2) {
      L.polyline([[lat, 1], [lat, 7]], gridStyle).addTo(map);
    }
    for (let lng = 1; lng <= 7; lng += 1) {
      L.polyline([[4, lng], [14, lng]], gridStyle).addTo(map);
    }

    // Connecting route line between the two cities (cartography flourish)
    L.polyline(sites.map((s) => s.coords), {
      color: "#d9a441", weight: 2, dashArray: "8 8", opacity: 0.7
    }).addTo(map);

    // Tree markers sized by count
    sites.forEach((s) => {
      const radius = Math.sqrt(s.trees) * 260; // metres
      L.circle(s.coords, { radius, color: "#4caf6e", weight: 1.5, fillColor: "#4caf6e", fillOpacity: 0.18 }).addTo(map);
      L.circleMarker(s.coords, {
        radius: 9, color: "#8fd694", weight: 2, fillColor: "#d9a441", fillOpacity: 1
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:'Space Grotesk',sans-serif;min-width:190px">
             <strong style="font-size:14px">${s.name}</strong><br>
             <span style="color:#2e8b57;font-weight:700">${s.trees} trees planted</span><br>
             <em>Species:</em> ${s.species}<br>
             <span style="font-size:12px">${s.note}</span><br>
             <span style="font-size:11px;color:#666">📍 ${s.coords[0].toFixed(4)}°N, ${s.coords[1].toFixed(4)}°E</span>
           </div>`
        );
    });

    // Fly to site when chips are clicked
    document.querySelectorAll("[data-flyto]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const idx = parseInt(chip.dataset.flyto, 10);
        const s = sites[idx];
        if (s) map.flyTo(s.coords, 11, { duration: 1.6 });
      });
    });
  }
})();

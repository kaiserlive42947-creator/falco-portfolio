(() => {
  const $ = (q, el=document) => el.querySelector(q);
  const $$ = (q, el=document) => Array.from(el.querySelectorAll(q));

  const toast = $("#toast");
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 1400);
  };

  $("#year").textContent = String(new Date().getFullYear());

  const mobileNav = $("#mobileNav");
  const menuBtn = $("#menuBtn");
  const setMobile = (open) => {
    mobileNav.classList.toggle("open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
  };
  menuBtn?.addEventListener("click", () => setMobile(!mobileNav.classList.contains("open")));
  $$("#mobileNav a").forEach(a => a.addEventListener("click", () => setMobile(false)));

  const themeToggle = $("#themeToggle");
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved === "light") root.setAttribute("data-theme", "light");
  const refreshIcon = () => {
    const isLight = root.getAttribute("data-theme") === "light";
    themeToggle.querySelector(".i").textContent = isLight ? "☀" : "☾";
  };
  refreshIcon();

  themeToggle?.addEventListener("click", () => {
    const isLight = root.getAttribute("data-theme") === "light";
    if (isLight) {
      root.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
      showToast("Dark theme");
    } else {
      root.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
      showToast("Light theme");
    }
    refreshIcon();
  });

  const progress = $("#scrollProgress");
  const onScroll = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    progress.style.width = `${Math.max(0, Math.min(1, scrolled))*100}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$("[data-reveal]").forEach(el => io.observe(el));

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied ✅");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy");
      ta.remove();
      showToast("Copied ✅");
    }
  };

  $("#copyDiscord")?.addEventListener("click", async () => copyText($("#discordText").textContent.trim()));
  $("#copyEmail")?.addEventListener("click", async () => copyText($("#emailText").textContent.trim()));
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sel = btn.getAttribute("data-copy");
      const el = document.querySelector(sel);
      if (el) copyText(el.textContent.trim());
    });
  });

  $("#contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const type = fd.get("type");
    const budget = fd.get("budget");
    const msg = fd.get("msg");
    const subject = encodeURIComponent(`[Portfolio] ${type} (${budget})`);
    const body = encodeURIComponent(`${msg}\n\n— Sent from Falco portfolio\nDiscord: ${$("#discordText").textContent.trim()}`);
    const email = $("#emailText").textContent.trim();
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  });

  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let w, h, stars;

  const resize = () => {
    w = canvas.width = window.innerWidth * devicePixelRatio;
    h = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    stars = Array.from({ length: Math.floor((window.innerWidth * window.innerHeight) / 24000) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.4 + 0.2) * devicePixelRatio,
      a: Math.random() * 0.8 + 0.2,
      s: Math.random() * 0.25 + 0.05
    }));
  };
  window.addEventListener("resize", resize);
  resize();

  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    ctx.fillStyle = isLight ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.65)";
    for (const st of stars) {
      st.y += st.s * devicePixelRatio;
      if (st.y > h) { st.y = -10; st.x = Math.random() * w; }
      ctx.globalAlpha = st.a;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  setTimeout(() => showToast("Portfolio ready ✦"), 650);
})();

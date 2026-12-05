(() => {
  // Opening hours in Karachi time. Day: 0 = Sun … 6 = Sat. Minutes from midnight.
  const HOURS = {
    0: [10 * 60 + 30, 19 * 60],
    1: [10 * 60, 18 * 60],
    2: [10 * 60, 18 * 60],
    3: [10 * 60, 18 * 60],
    4: [10 * 60, 18 * 60],
    5: [10 * 60, 23 * 60 + 45],
    6: [10 * 60, 20 * 60],
  };
  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function karachiNow() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: map[get("weekday")], mins: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
  }

  const fmt = (m) => {
    const h = Math.floor(m / 60), mm = m % 60;
    const ampm = h >= 12 ? "pm" : "am";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return mm ? `${h12}:${String(mm).padStart(2, "0")}${ampm}` : `${h12}${ampm}`;
  };

  function updateStatus() {
    const el = document.querySelector("[data-status]");
    const text = document.querySelector("[data-status-text]");
    if (!el) return;
    const { day, mins } = karachiNow();
    const [open, close] = HOURS[day];

    el.classList.remove("is-open", "is-closed");
    if (mins >= open && mins < close) {
      el.classList.add("is-open");
      const left = close - mins;
      text.textContent = left <= 60 ? `Open now · closing at ${fmt(close)}` : `Open now · till ${fmt(close)}`;
    } else {
      el.classList.add("is-closed");
      if (mins < open) {
        text.textContent = `Closed · opens today at ${fmt(open)}`;
      } else {
        const next = (day + 1) % 7;
        text.textContent = `Closed · opens tomorrow (${DAY_NAMES[next]}) at ${fmt(HOURS[next][0])}`;
      }
    }

    document.querySelectorAll("[data-day]").forEach((d) => {
      d.classList.toggle("is-today", Number(d.dataset.day) === day);
    });
  }

  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  // Ticket order number: just today's date, printed like a receipt.
  const orderNo = document.querySelector("[data-order-no]");
  if (orderNo) {
    const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "2-digit" }).format(new Date());
    orderNo.textContent = d.replace("/", "");
  }

  // Tap to open a burger stack on touch screens.
  document.querySelectorAll(".stack").forEach((s) => {
    s.addEventListener("click", () => {
      const wasOpen = s.classList.contains("is-open");
      document.querySelectorAll(".stack.is-open").forEach((o) => o.classList.remove("is-open"));
      if (!wasOpen) s.classList.add("is-open");
    });
  });

  // Floating order button appears once the hero is scrolled past.
  const floatBtn = document.querySelector(".float-order");
  const onScroll = () => floatBtn && floatBtn.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Scroll reveal.
  const targets = document.querySelectorAll(".method__steps li, .stack, .day, .find__copy > *");
  targets.forEach((t) => t.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    targets.forEach((t, i) => {
      t.style.transitionDelay = `${(i % 4) * 70}ms`;
      io.observe(t);
    });
  } else {
    targets.forEach((t) => t.classList.add("is-in"));
  }
})();

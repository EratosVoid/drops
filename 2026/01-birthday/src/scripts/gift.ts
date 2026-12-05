import { burst, rain } from "./confetti";

// Set this to the public link of the drops repo to show a small
// "make one for someone" line at the end. Leave "" to hide it.
const DROPS_URL = "https://github.com/EratosVoid/drops";

type Gift = {
  to: string;
  from?: string;
  birthday?: string;
  age?: number | string;
  lockUntilBirthday?: boolean;
  note?: string;
  coverPhoto?: string;
  memories?: { photo: string; caption?: string; when?: string }[];
  wishes?: { name: string; message: string; photo?: string }[];
  closing?: string;
};

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PALETTE = ["#e0674f", "#d9a441", "#9db59a", "#c98aa0", "#7d9cc0", "#c5503a"];
const EASE = "cubic-bezier(.7,0,.25,1)";
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export async function start() {
  let gift: Gift;
  try {
    const res = await fetch(new URL("gift.json", document.baseURI), { cache: "no-cache" });
    if (!res.ok) throw new Error(`Could not find gift.json (error ${res.status}). It must sit next to index.html.`);
    const text = await res.text();
    try {
      gift = JSON.parse(text);
    } catch (e) {
      throw new Error(`gift.json has a typo. ${(e as Error).message}\n\nCheck for a missing comma or quote near that spot.`);
    }
    if (!gift.to) throw new Error(`gift.json needs a "to" name.`);
  } catch (e) {
    const box = document.createElement("p");
    box.className = "error-box";
    box.textContent = (e as Error).message;
    $("stage").append(box);
    $("hint").hidden = true;
    return;
  }
  const parts = render(gift);
  slides(gift, parts);
}

/* ---------------- Fill the page ---------------- */
type Parts = { mem: ReturnType<typeof memories> | null; cake: ReturnType<typeof candles> };

function render(g: Gift): Parts {
  document.title = `For ${g.to}`;
  $("tag-name").textContent = g.to;
  $("inside-line").textContent = `Happy birthday, ${g.to.split(" ")[0]}`;

  const name = $("name");
  name.setAttribute("aria-label", g.to);
  let i = 0;
  for (const word of g.to.split(" ")) {
    const w = document.createElement("span");
    w.className = "w";
    w.setAttribute("aria-hidden", "true");
    for (const ch of word) {
      const c = document.createElement("span");
      c.className = "c";
      c.style.setProperty("--i", String(i++));
      c.textContent = ch;
      w.append(c);
    }
    name.append(w);
  }
  if (g.age !== undefined && g.age !== "") { $("age").hidden = false; $("age-n").textContent = String(g.age); }
  $("note").textContent = g.note || "";
  if (g.from) {
    $("from").textContent = `With love, ${g.from}`;
    $("footer-from").textContent = `Made with love by ${g.from}`;
  }
  $("closing").textContent = g.closing || "Here's to your best year yet.";
  if (DROPS_URL) { $("credit").hidden = false; $<HTMLAnchorElement>("credit-link").href = DROPS_URL; }

  const cover = g.coverPhoto || g.memories?.find((m) => m.photo)?.photo;
  if (cover) {
    $<HTMLImageElement>("pop-img").src = cover;
    $("pop-cap").textContent = g.to;
    $("pop").hidden = false;
  }

  floatingBits();
  const mem = g.memories?.length ? memories(g.memories) : null;
  if (g.wishes?.length) wishes(g.wishes);
  return { mem, cake: candles() };
}

function floatingBits() {
  const host = $("bits");
  const n = innerWidth < 700 ? 14 : 26;
  for (let k = 0; k < n; k++) {
    const s = document.createElement("span");
    const size = 6 + Math.random() * 14;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${size}px;--r:${Math.random() < 0.5 ? "50%" : "3px"};--c:${PALETTE[k % PALETTE.length]};--d:${6 + Math.random() * 8}s;--x:${(Math.random() - 0.5) * 80}px;--y:${(Math.random() - 0.5) * 80}px;--rot:${Math.random() * 180}deg`;
    host.append(s);
  }
}

/* ---------------- Unboxing steps ---------------- */
// Each step owns some CSS variables on the stage and animates them 0 to 1 (or back).
type Step = { dur: number; set: (t: number) => void; hint: string; enter?: () => void };

function unboxSteps(stage: HTMLElement): Step[] {
  const v = (k: string, x: number) => stage.style.setProperty(k, x.toFixed(4));
  return [
    {
      dur: 2300, hint: "",
      set: (t) => { v("--u", ease(seg(t, 0, 0.55))); v("--r", ease(seg(t, 0.35, 1))); },
      enter: () => { navigator.vibrate?.(12); },
    },
    {
      dur: 2900, hint: "",
      set: (t) => { v("--f1", ease(seg(t, 0, 0.6))); v("--f2", ease(seg(t, 0.42, 1))); },
      enter: () => { navigator.vibrate?.(18); },
    },
    {
      dur: 2500, hint: "Tap to continue",
      set: (t) => { v("--d", ease(t)); },
      enter: () => {
        setTimeout(() => {
          const r = $("pop").getBoundingClientRect();
          burst(innerWidth / 2, r.height ? r.top + r.height * 0.3 : innerHeight / 2, 200, 15);
          navigator.vibrate?.([20, 40, 30]);
        }, still ? 0 : 800);
      },
    },
  ];
}

function tween(dur: number, from: number, to: number, fn: (t: number) => void) {
  return new Promise<void>((done) => {
    if (still) { fn(to); done(); return; }
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      fn(from + (to - from) * k);
      if (k < 1) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });
}

/* ---------------- Slides ---------------- */
// Click only: tap the gift to open it step by step, then a button on each slide moves on.
// Refreshing the page starts again from the wrapped gift.
function slides(g: Gift, parts: Parts) {
  const stage = $("stage");
  const hint = $("hint");
  const hintText = $("hint-text");
  const list = [...document.querySelectorAll<HTMLElement>("[data-slide]")].filter((s) => !s.hidden);
  const steps = unboxSteps(stage);
  let index = 0;
  let step = 0;
  let busy = false;

  // Countdown and the optional lock
  const birthday = g.birthday ? new Date(`${g.birthday}T00:00:00`) : null;
  const locked = !!(g.lockUntilBirthday && birthday && Date.now() < birthday.getTime());
  const count = $("count");
  const updateCount = () => {
    if (!birthday) return;
    const ms = birthday.getTime() - Date.now();
    if (new Date().toDateString() === birthday.toDateString()) count.textContent = "It's today!";
    else if (ms > 0) {
      const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
      count.textContent = `${d ? `${d} day${d > 1 ? "s" : ""}, ` : ""}${h} hour${h === 1 ? "" : "s"}${d ? "" : `, ${m} min`} to go`;
    } else count.textContent = "";
  };
  updateCount();
  setInterval(updateCount, 30000);

  // The hint stays out of the way: it only fades in after a short pause with no taps.
  const IDLE = still ? 800 : 2600;
  let hintTimer = 0;
  let hintNow = "";
  const setHint = (text: string, delay = IDLE) => {
    hintNow = text;
    hint.classList.add("out");
    clearTimeout(hintTimer);
    if (!text) return;
    hintTimer = window.setTimeout(() => { hintText.textContent = text; hint.classList.remove("out"); }, delay);
  };
  const firstHint = locked ? "Opens on the day" : "Tap to open";
  setHint(firstHint, 1400);
  addEventListener("pointerdown", () => { if (!busy) setHint(hintNow); else { hint.classList.add("out"); clearTimeout(hintTimer); } }, { passive: true });

  // What the next tap will do, shown in the small pill at the bottom
  const cueFor = (el: HTMLElement) => {
    if (el.id === "memories-section" && parts.mem) {
      const [i, n] = parts.mem.position();
      return i < n ? "Next memory" : "Tap to continue";
    }
    if (el.id === "finale") return parts.cake.done() ? "" : "Tap to blow out a candle";
    if (el.id === "hero") return "Tap right to continue, left to go back";
    return "Tap to continue";
  };

  list[0].classList.add("active");
  stage.classList.add("idle");

  // One tap plays the whole unwrap, slowly, through to the reveal.
  const openAll = async () => {
    busy = true;
    stage.classList.remove("idle");
    hint.classList.add("out");
    clearTimeout(hintTimer);
    while (step < steps.length) {
      const s = steps[step];
      s.enter?.();
      await tween(s.dur, 0, 1, s.set);
      step++;
      if (step < steps.length) await new Promise((r) => setTimeout(r, still ? 0 : 350));
    }
    busy = false;
    setHint(steps[steps.length - 1].hint);
  };

  const enter = (el: HTMLElement, fresh = true) => {
    const firstHero = el.id === "hero" && !el.classList.contains("revealed");
    setHint(cueFor(el), firstHero ? 3000 : IDLE);
    if (el.id === "hero") el.classList.add("revealed");
    const items = fresh ? el.querySelectorAll<HTMLElement>("[data-anim]") : [];
    // Animate "translate" (not "transform") so each element keeps its own transform, like a card's tilt.
    items.forEach((it, i) => it.animate(
      [{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }],
      { duration: still ? 1 : 600, delay: still ? 0 : i * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
    ));
    el.classList.remove("pending");
    el.dispatchEvent(new CustomEvent("slide:enter"));
  };


  const slideTo = async (to: number) => {
    if (to >= list.length || to < 0) return;
    busy = true;
    const dir = to > index ? 1 : -1;
    const out = list[index];
    const inn = list[to];
    inn.scrollTop = 0;
    // The page lands first with its content hidden; the content animates in once it has arrived.
    if (dir > 0 && !still) inn.classList.add("pending");
    inn.classList.add("active");
    out.classList.add("leaving");
    out.classList.remove("active");
    index = to;
    const d = still ? 200 : dir > 0 ? 1000 : 850;
    // Forward: the new slide rises over the old one, which sinks back.
    // Back: the exact reverse. The current slide drops away and the previous one comes forward from behind.
    const sunk = { transform: "translateY(-10%) scale(.94)", opacity: 0.25, filter: "brightness(.8)" };
    const flat = { transform: "none", opacity: 1, filter: "brightness(1)" };
    const below = { transform: "translateY(100%)", boxShadow: "0 -30px 60px -20px #0000" };
    const over = { transform: "none", boxShadow: "0 -30px 60px -20px #0003" };
    (dir > 0 ? inn : out).style.zIndex = "2";
    (dir > 0 ? out : inn).style.zIndex = "1";
    const fade = [{ opacity: 1 }, { opacity: 0 }];
    const a1 = out.animate(still ? fade : dir > 0 ? [flat, sunk] : [over, below], { duration: d, easing: EASE });
    const a2 = inn.animate(still ? [...fade].reverse() : dir > 0 ? [below, over] : [sunk, flat], { duration: d, easing: EASE });
    if (to === 0) setHint(steps[steps.length - 1].hint);
    else setTimeout(() => enter(inn, dir > 0), dir > 0 ? d * 0.92 : d * 0.6);
    await Promise.all([a1.finished, a2.finished]);
    out.style.zIndex = inn.style.zIndex = "";
    out.classList.remove("leaving");
    out.dispatchEvent(new CustomEvent("slide:leave"));
    busy = false;
  };

  // One tap anywhere: each slide decides what that tap does.
  const next = (target?: Element | null) => {
    if (busy || locked) return;
    const el = list[index];
    if (index === 0 && step < steps.length) return openAll();
    if (el.id === "memories-section" && parts.mem?.next()) { setHint(cueFor(el)); return; }
    if (el.id === "finale") {
      // The end: taps just throw a little confetti. Refreshing the page starts over.
      if (parts.cake.done()) { burst(lastX, lastY, 36, 8); return; }
      parts.cake.blow(target?.closest(".candle"));
      setHint(cueFor(el), parts.cake.done() ? 3200 : IDLE);
      return;
    }
    slideTo(index + 1);
  };

  const goBack = () => {
    if (busy) return;
    const el = list[index];
    if (el.id === "memories-section" && parts.mem?.prev()) { setHint(cueFor(el)); return; }
    slideTo(index - 1);
  };

  let lastX = innerWidth, lastY = innerHeight / 2;
  addEventListener("click", (e) => {
    lastX = e.clientX;
    lastY = e.clientY;
    const t = e.target as Element;
    if (t.closest("a")) return;
    // Like stories: the left third of the screen goes back, anywhere else goes forward.
    if (index > 0 && e.clientX < innerWidth / 3) goBack();
    else next(t);
  });
  customCursor((x) => {
    if (busy || locked) return "busy";
    const el = list[index];
    if (index === 0) return step < steps.length ? "open" : "next";
    if (x < innerWidth / 3) return "back";
    if (el.id === "finale") return parts.cake.done() ? "party" : "blow";
    return "next";
  });

  addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !(e.target as Element).closest("a")) { e.preventDefault(); next(); }
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft" && index > 0) { e.preventDefault(); goBack(); }
  });
}

/* ---------------- Custom cursor ---------------- */
// A small dot that sits exactly on the mouse, with a tiny arrow for back or forward.
function customCursor(modeAt: (x: number) => string) {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const c = $("cursor");
  const dot = $("c-dot");
  document.documentElement.classList.add("has-cursor");
  c.classList.add("off");
  let x = -100, seen = false;
  const update = () => {
    c.dataset.mode = modeAt(x);
    const on = document.querySelector(".slide.active")?.id;
    c.classList.toggle("light", on === "unbox" || on === "memories-section");
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX;
    seen = true;
    dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    c.classList.remove("off");
    update();
  }, { passive: true });
  addEventListener("pointerdown", () => c.classList.add("press"), { passive: true });
  addEventListener("pointerup", () => c.classList.remove("press"), { passive: true });
  document.addEventListener("mouseleave", () => c.classList.add("off"));
  document.addEventListener("mouseenter", () => { if (seen) c.classList.remove("off"); });
  setInterval(() => { if (seen) update(); }, 200);
}

/* ---------------- Memories: full-screen story ---------------- */
function memories(list: NonNullable<Gift["memories"]>) {
  $("memories-section").hidden = false;
  const story = $("story");
  const bars = $("bars");
  const frames = list.map((m, k) => {
    const fig = document.createElement("figure");
    fig.className = "frame";
    const bg = new Image();
    bg.className = "bg";
    bg.alt = "";
    const fg = new Image();
    fg.className = "fg";
    fg.alt = m.caption || "";
    bg.src = fg.src = m.photo;
    if (k > 1) { bg.loading = fg.loading = "lazy"; }
    fig.append(bg, fg);
    story.append(fig);
    bars.append(document.createElement("i"));
    return fig;
  });

  const capWhen = $("cap-when");
  const capTitle = $("cap-title");
  let current = -1;
  const show = (i: number) => {
    frames.forEach((f, k) => f.classList.toggle("on", k === i));
    [...bars.children].forEach((b, k) => b.classList.toggle("seen", k <= i));
    capWhen.textContent = list[i].when || "";
    capTitle.textContent = list[i].caption || "";
    if (current >= 0 && !still) {
      $("story-cap").animate(
        [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
        { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }
    current = i;
  };
  show(0);

  return {
    position: () => [current + 1, frames.length] as const,
    // Shows the next photo; returns false once every photo has been seen.
    next: () => {
      if (current >= frames.length - 1) return false;
      show(current + 1);
      return true;
    },
    // Shows the previous photo; returns false on the first one.
    prev: () => {
      if (current <= 0) return false;
      show(current - 1);
      return true;
    },
  };
}

/* ---------------- Wishes ---------------- */
function wishes(list: NonNullable<Gift["wishes"]>) {
  $("wishes-section").hidden = false;
  const host = $("wishes");
  list.forEach((w, k) => {
    const card = document.createElement("article");
    card.className = "wish";
    card.dataset.anim = "";
    card.style.setProperty("--r", `${[-1.2, 0.8, -0.6, 1.1, -0.9, 0.6][k % 6]}deg`);
    card.style.setProperty("--c", PALETTE[k % PALETTE.length]);
    const p = document.createElement("p");
    p.textContent = w.message;
    const who = document.createElement("div");
    who.className = "who";
    const av = document.createElement("span");
    av.className = "av";
    if (w.photo) av.append(Object.assign(new Image(), { src: w.photo, alt: "" }));
    else av.textContent = (w.name || "?").trim().charAt(0).toUpperCase();
    who.append(av, w.name);
    card.append(p, who);
    host.append(card);
  });
}

/* ---------------- Candles ---------------- */
function candles() {
  const all = [...document.querySelectorAll<HTMLElement>(".candle")];
  all.forEach((c) => { c.tabIndex = -1; c.removeAttribute("type"); });
  const lit = () => all.filter((c) => !c.classList.contains("out"));
  return {
    done: () => lit().length === 0,
    // Blows out the tapped candle, or the next one still lit.
    blow: (target?: Element | null) => {
      const c = (target && lit().includes(target as HTMLElement) ? target : lit()[0]) as HTMLElement | undefined;
      if (!c) return;
      c.classList.add("out");
      c.setAttribute("aria-label", "Candle blown out");
      navigator.vibrate?.(10);
      if (lit().length === 0) {
        const r = c.closest(".cake-wrap")!.getBoundingClientRect();
        setTimeout(() => {
          $("finale").classList.add("done");
          burst(r.left + r.width / 2, r.top + r.height * 0.4, 200, 15);
          setTimeout(() => rain(140), 300);
        }, 500);
      }
    },
  };
}

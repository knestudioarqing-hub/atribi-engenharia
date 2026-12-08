"use strict";
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const narrow = matchMedia("(max-width: 850px)");
const facade = $(".facade img");
const startScan = () => facade.parentElement.classList.add("loaded");
if (facade.complete) startScan();
else facade.addEventListener("load", startScan, { once: true });

// A navegação móvel permanece no fluxo de foco do cabeçalho.
const menu = $("#menu");
const toggle = $(".menu-toggle");
function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  if (open) menu.querySelector("a").focus();
}
toggle.onclick = () => setMenu(!menu.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest("header")) setMenu(false);
});
narrow.addEventListener("change", () => setMenu(false));

const dialog = $("dialog");
for (const point of all(".discipline")) {
  point.onclick = () => {
    $(".detail").classList.toggle(
      "sanitary",
      point.classList.contains("sanitary"),
    );
    $(".detail").style.setProperty(
      "--pos",
      point.style.getPropertyValue("--pos"),
    );
    $("#detail-title").textContent = point.querySelector("strong").textContent;
    $("dialog p").textContent = point.querySelector(
      ".description > span",
    ).textContent;
    const lens = point.querySelector(".zoom").getBoundingClientRect();
    dialog.style.setProperty(
      "--from-x",
      (lens.left + lens.width / 2 - innerWidth / 2) * 0.35 + "px",
    );
    dialog.style.setProperty(
      "--from-y",
      (lens.top + lens.height / 2 - innerHeight / 2) * 0.35 + "px",
    );
    dialog.showModal();
  };
}
dialog.addEventListener("click", (event) => {
  const box = dialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dialog.close();
});

const cards = all(".card");
const slots = ["main", "right", "far", "left"];
let current = 0;
function select(index, focus = false) {
  const previous = current;
  current = (index + cards.length) % cards.length;
  cards.forEach((card, i) => {
    const slot = slots[(i - current + cards.length) % cards.length];
    const name = card.querySelector("strong").textContent;
    card.dataset.slot = slot;
    card.tabIndex = i === current ? 0 : -1;
    card.setAttribute(
      "aria-label",
      i === current ? "Abrir projeto " + name : "Destacar " + name,
    );
    card.setAttribute("aria-current", String(i === current));
    card.setAttribute("aria-hidden", String(narrow.matches && slot === "far"));
  });
  $("#current").textContent =
    current +
    1 +
    " de " +
    cards.length +
    " — " +
    cards[current].querySelector("strong").textContent;
  if (previous !== current && Element.prototype.animate) {
    const card = cards[current];
    card.querySelector("img").animate([{ scale: 1.09 }, { scale: 1 }], {
      duration: 830,
      easing: "ease-out",
    });
    card.querySelector(".info").animate(
      [
        { opacity: 0, translate: "0 16px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 490, delay: 105, fill: "backwards", easing: "ease-out" },
    );
  }
  if (focus) cards[current].focus({ preventScroll: true });
}
select(0);
narrow.addEventListener("change", () => select(current));
all(".controls button").forEach(
  (button, i) => (button.onclick = () => select(current + (i ? 1 : -1))),
);
$(".projects").onkeydown = (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  select(
    current + (event.key === "ArrowRight" ? 1 : -1),
    event.target.matches(".card"),
  );
};
let origin,
  lastSwipe = -Infinity;
const deck = $(".deck");
deck.addEventListener("dragstart", (event) => event.preventDefault());
deck.onpointerdown = (event) => {
  if (event.isPrimary) origin = [event.clientX, event.clientY];
};
function releaseDrag() {
  origin = null;
  deck.classList.remove("dragging");
  deck.style.removeProperty("--drag");
}
window.addEventListener("pointermove", (event) => {
  if (!origin || !event.isPrimary) return;
  const dx = event.clientX - origin[0];
  if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - origin[1]))
    return;
  deck.classList.add("dragging");
  deck.style.setProperty("--drag", 32 * Math.tanh(dx / 100) + "px");
});
deck.onpointercancel = releaseDrag;
window.addEventListener("blur", releaseDrag);
window.addEventListener("pointerup", (event) => {
  if (!origin || !event.isPrimary) return;
  const dx = event.clientX - origin[0],
    dy = event.clientY - origin[1];
  releaseDrag();
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
    lastSwipe = performance.now();
    select(current + (dx < 0 ? 1 : -1));
  }
});
cards.forEach(
  (card, i) =>
    (card.onclick = (event) => {
      if (event.detail && performance.now() - lastSwipe < 350)
        return event.preventDefault();
      if (i !== current) {
        event.preventDefault();
        select(i, true);
      }
    }),
);

function toggleModel() {
  finishEntrance($("#model"));
  const combined = $(".tech").classList.toggle("integrated");
  $("#model").setAttribute("aria-pressed", String(combined));
  $(".integrate span").textContent = combined
    ? "Separar disciplinas"
    : "Integrar disciplinas";
}
$(".integrate").onclick = toggleModel;
$("#model").onclick = toggleModel;

// Cada elemento entra quando alcança a tela. O conteúdo permanece disponível
// se o navegador não oferecer animações.
const entrances = new WeakMap();
function finishEntrance(root) {
  for (const el of [root, ...root.querySelectorAll("*")]) {
    const animation = entrances.get(el);
    if (animation) animation.cancel();
  }
}
function enter(
  el,
  from,
  delay = 0,
  duration = 720,
  easing = "cubic-bezier(.18,.78,.24,1)",
) {
  if (!el) return;
  const to = from.clipPath ? { clipPath: "inset(0 round 0px)" } : {};
  const animation = el.animate([from, to], {
    duration,
    delay,
    easing,
    fill: "backwards",
  });
  entrances.set(el, animation);
}
function lift(el, delay = 0) {
  enter(el, { opacity: 0, transform: "translateY(26px)" }, delay);
}
// O valor final permanece disponível para leitores de tela durante a contagem.
const counterFrames = new WeakMap();
const numberFormat = new Intl.NumberFormat("pt-BR");

function resetCounts(group) {
  cancelAnimationFrame(counterFrames.get(group));
  counterFrames.delete(group);
  for (const el of group.querySelectorAll("[data-count]")) {
    el.textContent = "0";
  }
}

function countUp(group) {
  resetCounts(group);
  const numbers = [...group.querySelectorAll("[data-count]")];
  const start = performance.now();
  const duration = 1450;
  const stagger = 100;
  function tick(now) {
    numbers.forEach((el, i) => {
      const t = Math.min(1, Math.max(0, (now - start - i * stagger) / duration));
      const value = Math.round(Number(el.dataset.count) * (1 - (1 - t) ** 3));
      const text = numberFormat.format(value);
      if (el.textContent !== text) el.textContent = text;
    });
    if (now - start < duration + (numbers.length - 1) * stagger) {
      counterFrames.set(group, requestAnimationFrame(tick));
    } else {
      counterFrames.delete(group);
    }
  }
  counterFrames.set(group, requestAnimationFrame(tick));
}

function startEntrances() {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate)
    return;
  const played = new WeakSet();
  const repeat = ".stats,.discipline,.deck,#model,.portrait,.reach,.call";
  const stats = $(".stats");
  for (const el of stats.querySelectorAll("[data-count]")) {
    const finalValue = document.createElement("span");
    finalValue.className = "sr";
    finalValue.textContent = el.textContent;
    el.after(finalValue);
    el.setAttribute("aria-hidden", "true");
  }
  resetCounts(stats);
  const effects = new Map();
  function watch(selector, effect) {
    for (const el of all(selector)) effects.set(el, effect);
  }
  watch(
    ".about h2,.about p,.services h2,.projects h2,.explanation small,.explanation h2,.explanation p,.reach h2",
    (el) => lift(el),
  );
  // O botão permanece no lugar se receber um clique durante a entrada.
  watch(".integrate", (el) => enter(el, { opacity: 0 }));
  watch(".units", (el) =>
    enter(el, { opacity: 0, clipPath: "inset(0 100% 0 0)" }, 80, 950),
  );
  watch(".seal", (el) =>
    enter(el, { opacity: 0, transform: "translateY(-22px)" }, 120),
  );
  watch(".stats", (el) => {
    [...el.children].forEach((item, i) => lift(item, i * 100));
    countUp(el);
  });
  watch(".tower > img", (el) =>
    enter(
      el,
      { opacity: 0.2, clipPath: "inset(0 0 35% 0 round 18px)" },
      0,
      930,
    ),
  );
  watch(".discipline", (el, delay) => {
    const part = (selector) => el.querySelector(selector);
    enter(part(".pin"), { opacity: 0, transform: "scale(.4)" }, delay, 390);
    enter(part(".line"), { transform: "scaleX(0)" }, delay + 90, 480);
    enter(
      part(".zoom"),
      { opacity: 0, transform: "scale(.55)" },
      delay + 260,
      570,
      "cubic-bezier(.23,1.3,.38,1)",
    );
    enter(
      part(".description"),
      { opacity: 0, transform: "translateX(18px)" },
      delay + 325,
      520,
    );
  });
  watch(".deck", (el) => {
    for (const card of el.querySelectorAll(".card")) {
      const slot = card.dataset.slot;
      const offset = { main: 0, left: 32, right: -32, far: 65 }[slot];
      const delay = { main: 0, left: 95, right: 130, far: 180 }[slot];
      enter(
        card,
        {
          opacity: 0,
          transform: "translate(" + offset + "%, 20px) scale(.91)",
        },
        delay,
        820,
      );
    }
  });
  watch(".controls", (el) => lift(el, 100));
  watch(".explanation li", (el, delay) =>
    enter(el, { opacity: 0, transform: "translateX(-18px)" }, delay),
  );
  // A vista começa montada. As camadas se afastam e as legendas entram por último.
  watch("#model", (el) => {
    if (el.getAttribute("aria-pressed") === "true") return;
    const floors = el.querySelectorAll(".floor");
    enter(
      floors[0],
      { transform: "translateY(100%)", opacity: 0.36 },
      100,
      1150,
    );
    enter(floors[1], { opacity: 0.3 }, 0, 580);
    enter(
      floors[2],
      { transform: "translateY(-100%)", opacity: 0.52 },
      100,
      1150,
    );
    floors.forEach((floor, i) =>
      enter(
        floor.firstElementChild,
        { opacity: 0, transform: "translateX(-16px)" },
        650 + i * 80,
        480,
      ),
    );
    enter(
      el.querySelector(".cube"),
      { opacity: 0, transform: "rotate(-60deg)" },
      240,
      860,
    );
  });
  watch(".portrait", (el) => {
    enter(
      el.querySelector(".team-title"),
      { transform: "translateY(21%)" },
      80,
      1150,
    );
    enter(
      el.lastElementChild,
      { opacity: 0.35, transform: "translateY(4%) scale(1.035)" },
      0,
      1000,
    );
  });
  watch(".team .caption,.call", (el) => {
    lift(el.querySelector("h2"));
    lift(el.querySelector(".pill"), 145);
    enter(
      el.querySelector(".bridge"),
      { clipPath: "inset(0 0 0 100%)" },
      60,
      1250,
    );
  });
  watch(".reach", (el) =>
    enter(
      el.querySelector(".panorama"),
      { opacity: 0.25, clipPath: "inset(0 75% 0 0)" },
      0,
      1200,
    ),
  );
  watch(".footer-grid > *", (el, delay) => lift(el, delay));

  // Só repetir após a saída completa, sem reiniciar a cada pequeno movimento.
  const thresholds = [0, 0.05, 0.12, 0.25, 0.35];
  const observer = new IntersectionObserver(
    (entries) => {
      const batches = new Map();
      for (const {
        target,
        isIntersecting,
        intersectionRatio,
        boundingClientRect,
      } of entries) {
        if (!isIntersecting) {
          if (played.delete(target)) {
            finishEntrance(target);
            if (target === stats) resetCounts(stats);
          }
          continue;
        }
        const min = target === stats || target.matches("#model")
          ? 0.35
          : target.matches(".reach,.discipline")
            ? 0.25
            : 0.12;
        const tall = boundingClientRect.height > innerHeight * 1.8;
        if (played.has(target) || intersectionRatio < (tall ? 0.05 : min))
          continue;
        played.add(target);
        // O próprio deslocamento de um título não deve reiniciar sua entrada.
        if (!target.matches(repeat)) observer.unobserve(target);
        target.classList.remove("waiting");
        const group = target.parentElement;
        const delay = batches.get(group) || 0;
        if (!target.matches(":focus-within"))
          effects.get(target)(target, delay);
        batches.set(group, Math.min(delay + 95, 380));
      }
    },
    { threshold: thresholds },
  );
  for (const el of effects.keys()) {
    if (el.matches("#model,.reach,.portrait,.deck,.discipline"))
      el.classList.add("waiting");
    observer.observe(el);
  }
  let leftHero = false;
  const heroObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) leftHero = true;
        else if (leftHero && entry.intersectionRatio >= 0.35) {
          leftHero = false;
          for (const animation of $(".facade").getAnimations({
            subtree: true,
          })) {
            if (["scan", "uncover"].includes(animation.animationName)) {
              animation.currentTime = 0;
              animation.play();
            }
          }
        }
      }
    },
    { threshold: [0, 0.35] },
  );
  heroObserver.observe($(".hero"));
  document.addEventListener(
    "focusin",
    (event) => {
      const el = event.target.closest(".waiting") || event.target;
      el.classList.remove("waiting");
      finishEntrance(el);
    },
  );
  deck.addEventListener("pointerdown", () => finishEntrance(deck));
}

startEntrances();

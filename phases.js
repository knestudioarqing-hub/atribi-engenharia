"use strict";
// Fases de projeto: a linha avança e cada etapa entra em sequência, no mesmo ritmo das entradas da página.
(() => {
  const track = document.querySelector(".phase-track");
  if (!track || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ease = "cubic-bezier(.18,.78,.24,1)";
  const vertical = () => matchMedia("(max-width: 850px)").matches;
  const head = document.querySelectorAll(".phases-head > *");
  const line = track.querySelector(".phase-line");
  const phases = [...track.querySelectorAll(".phase")];
  let played = false;
  const run = () => {
    head.forEach((el, i) =>
      el.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }],
        { duration: 720, delay: i * 95, easing: ease, fill: "backwards" }));
    line.animate([{ transform: vertical() ? "scaleY(0)" : "scaleX(0)" }, { transform: "none" }],
      { duration: 1400, delay: 150, easing: ease, fill: "backwards" });
    phases.forEach((el, i) => {
      const delay = 250 + i * 190;
      el.querySelector(".phase-dot").animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "none" }],
        { duration: 420, delay, easing: "cubic-bezier(.23,1.3,.38,1)", fill: "backwards" });
      [...el.children].slice(1).forEach((part, j) =>
        part.animate([{ opacity: 0, transform: vertical() ? "translateX(-14px)" : "translateY(18px)" }, { opacity: 1, transform: "none" }],
          { duration: 620, delay: delay + 80 + j * 60, easing: ease, fill: "backwards" }));
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay, fill: "backwards" });
    });
  };
  new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !played) { played = true; observer.disconnect(); run(); }
    }
  }, { threshold: 0.2 }).observe(track.parentElement);
})();

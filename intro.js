"use strict";
// Abertura: roda uma vez por visita, pode ser pulada e espera a página carregar.
(() => {
  const root = document.documentElement;
  const screen = document.querySelector(".intro-screen");
  if (!root.classList.contains("intro") || !screen) return;
  const started = performance.now();
  const MIN = 2450, MAX = 6000;
  let done = false;
  function finish() {
    if (done) return;
    done = true;
    root.classList.add("intro-out");
    // A cortina começa a subir e o site já ganha vida por baixo dela.
    setTimeout(() => root.classList.remove("intro"), 620);
    setTimeout(() => { screen.remove(); root.classList.remove("intro-out"); }, 1350);
  }
  const ready = () => setTimeout(finish, Math.max(0, MIN - (performance.now() - started)));
  if (document.readyState === "complete") ready();
  else addEventListener("load", ready, { once: true });
  setTimeout(finish, MAX);
  screen.addEventListener("click", finish);
  addEventListener("keydown", (event) => { if (["Escape", "Enter", " "].includes(event.key)) finish(); });
})();

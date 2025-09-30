import { Game } from "./Game.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game");
  if (!canvas) {
    console.error("Canvas element not found!");
    return;
  }
  if (window.game && typeof window.game.dispose === "function") {
    console.log("Disposing old Game instance");
    window.game.dispose();
  } else if (window.game) {
    console.warn("Existing game instance found but no dispose method, clearing manually");
    window.game = null;
  }
  window.game = new Game(canvas);
  console.log("Game initialized");
});

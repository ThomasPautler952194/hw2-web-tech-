export class Input {
  constructor(game) {
    this.game = game;
    this.keys = new Set();
    this._onKeyDown = this.onKeyDown.bind(this);
    this._onKeyUp = this.onKeyUp.bind(this);
    // Use window for key events to ensure capture
    window.addEventListener("keydown", this._onKeyDown, { passive: false });
    window.addEventListener("keyup", this._onKeyUp, { passive: false });
   
    this.game.canvas.setAttribute("tabindex", "0");
    this.game.canvas.addEventListener("click", () => {
      this.game.canvas.focus();
      console.log("Canvas focused"); // debug
    });
    this.game.canvas.focus();
    console.log("Input initialized"); // debug
  }

  onKeyDown(e) {
    if (e.key === "p" || e.key === "P") {
      this.game.togglePause();
    }
    this.keys.add(e.key);
    console.log("Key down:", e.key); // debug
    e.preventDefault();
  }

  onKeyUp(e) {
    this.keys.delete(e.key);
    e.preventDefault();
  }

  dispose() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    if (this.game.canvas) {
      this.game.canvas.removeEventListener("click", this.game.canvas.focus);
    }
  }
}
import { Farmer } from "./Farmer.js";
import { Crop, CROP_TYPES } from "./Crop.js";
import { Scarecrow } from "./Obstacle.js";
import { Input } from "./Input.js";
import { PowerUp } from "./PowerUp.js";

export const WIDTH = 900;
export const HEIGHT = 540;
export const TILE = 30;
export const GAME_LEN = 60;
export const GOAL = 15;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const aabb = (a, b) => {
  if (!Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isFinite(b.x) || !Number.isFinite(b.y)) {
    console.error("Invalid AABB input:", a, b);
    return false;
  }
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
};

export const State = Object.freeze({
  MENU: "MENU", PLAYING: "PLAYING", PAUSED: "PAUSED", GAME_OVER: "GAME_OVER", WIN: "WIN"
});

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.WIDTH = WIDTH; // Add to instance
    this.HEIGHT = HEIGHT; // Add to instance
    this.state = State.MENU;
    this.player = new Farmer(WIDTH / 2 - 17.5, HEIGHT - 80);
    if (!Number.isFinite(this.player.x) || !Number.isFinite(this.player.y)) {
      console.error("Invalid player position after init:", this.player.x, this.player.y);
      this.player = new Farmer(432.5, 460);
    }
    console.log("Game initialized, player at:", this.player.x, this.player.y);
    this.crops = [];
    this.obstacles = [];
    this.powerUps = [];
    this.activePowerUp = null;
    this.collisionCooldown = 0;
    this.lastTime = 0;
    this.timeLeft = GAME_LEN;
    this.spawnEvery = 0.8;
    this._accumSpawn = 0;
    this.difficultyTimer = 0;
    this.difficultyInterval = 10;
    this.spawnEveryMin = 0.25;
    this.score = 0;
    this.goal = GOAL;
    this.input = new Input(this);
    this._onResize = this.onResize.bind(this);
    window.addEventListener("resize", this._onResize);
    const get = id => document.getElementById(id);
    this.ui = {
      score: get("score"),
      time: get("time"),
      goal: get("goal"),
      status: get("status"),
      start: get("btnStart"),
      reset: get("btnReset"),
    };
    if (this.ui.goal) this.ui.goal.textContent = String(this.goal);
    if (this.ui.start) {
      this.ui.start.addEventListener("click", () => this.start());
    } else {
      console.error("Start button not found!");
    }
    if (this.ui.reset) {
      this.ui.reset.addEventListener("click", () => this.reset());
    } else {
      console.error("Reset button not found!");
    }
    this.tick = (ts) => {
      const dt = Math.min((ts - this.lastTime) / 1000, 0.033);
      this.lastTime = ts;
      this.update(dt);
      this.render();
      requestAnimationFrame(this.tick);
    };
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }

  onResize() {}

  start() {
    if (this.state === State.MENU || this.state === State.GAME_OVER || this.state === State.WIN) {
      this.reset();
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = "Playing…";
      this.lastTime = performance.now();
    } else if (this.state === State.PAUSED) {
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = "Playing…";
    }
  }

  reset() {
    this.player = new Farmer(this.WIDTH / 2 - 17.5, this.HEIGHT - 80);
    if (!Number.isFinite(this.player.x) || !Number.isFinite(this.player.y)) {
      console.error("Invalid player position after reset:", this.player.x, this.player.y);
      this.player = new Farmer(432.5, 460);
    }
    console.log("Player reset at:", this.player.x, this.player.y);
    this.crops.length = 0;
    this.obstacles.length = 0;
    this.powerUps.length = 0;
    if (this.activePowerUp) clearTimeout(this.activePowerUp);
    this.activePowerUp = null;
    this.score = 0;
    this.timeLeft = GAME_LEN;
    this._accumSpawn = 0;
    this.spawnEvery = 0.8;
    this.difficultyTimer = 0;
    this.collisionCooldown = 0;
    this.lastTime = performance.now();
    this.obstacles.push(new Scarecrow(200, 220), new Scarecrow(650, 160));
    this.syncUI();
    this.state = State.MENU;
  }

  togglePause() {
    if (this.state === State.PLAYING) {
      this.state = State.PAUSED;
      if (this.ui.status) this.ui.status.textContent = "Paused";
    } else if (this.state === State.PAUSED) {
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = "Playing…";
    }
  }

  syncUI() {
    if (this.ui.score) this.ui.score.textContent = String(this.score);
    if (this.ui.time) this.ui.time.textContent = Math.ceil(this.timeLeft);
    if (this.ui.goal) this.ui.goal.textContent = String(this.goal);
  }

  spawnCrop() {
    const gx = Math.floor(Math.random() * ((this.WIDTH - 2 * TILE) / TILE)) * TILE + TILE;
    const gy = Math.floor(Math.random() * ((this.HEIGHT - 2 * TILE) / TILE)) * TILE + TILE;
    const r = Math.random();
    let type = "wheat";
    if (r < 0.65) type = "wheat";
    else if (r < 0.9) type = "pumpkin";
    else type = "golden";
    this.crops.push(new Crop(gx, gy, type));
  }

  spawnPowerUp() {
    const gx = Math.floor(Math.random() * ((this.WIDTH - 2 * TILE) / TILE)) * TILE + TILE;
    const gy = Math.floor(Math.random() * ((this.HEIGHT - 2 * TILE) / TILE)) * TILE + TILE;
    this.powerUps.push(new PowerUp(gx, gy, "speed"));
  }

  update(dt) {
    if (this.state !== State.PLAYING) return;
    if (!this.player) {
      console.error("Player is undefined in update!");
      this.player = new Farmer(432.5, 460);
    }
    this.player.handleInput(this.input);
    this.player.update(dt, this);
    this.timeLeft = clamp(this.timeLeft - dt, 0, GAME_LEN);
    if (this.timeLeft <= 0) {
      this.state = (this.score >= this.goal) ? State.WIN : State.GAME_OVER;
      if (this.ui.status) this.ui.status.textContent = (this.state === State.WIN) ? "You Win!" : "Game Over";
      this.syncUI();
      return;
    }
    this._accumSpawn += dt;
    if (this._accumSpawn >= this.spawnEvery) {
      this.spawnCrop();
      this._accumSpawn = 0;
    }
    this.difficultyTimer += dt;
    if (this.difficultyTimer >= this.difficultyInterval) {
      this.difficultyTimer = 0;
      this.spawnEvery = Math.max(this.spawnEvery * 0.85, this.spawnEveryMin);
      if (Math.random() < 0.80) this.spawnPowerUp();
    }
    this.collisionCooldown = Math.max(0, this.collisionCooldown - dt);
    const hitObs = this.obstacles.some(o => aabb(this.player, o));
    if (hitObs && this.collisionCooldown <= 0) {
      this.score = Math.max(0, this.score - 1);
      this.collisionCooldown = 0.5;
      this.syncUI();
    }
    const collected = this.crops.filter(c => aabb(this.player, c));
    if (collected.length) {
      collected.forEach(c => c.dead = true);
      const gained = collected.reduce((acc, c) => acc + (CROP_TYPES[c.type]?.value || 1), 0);
      this.score += gained;
      this.syncUI();
      if (this.score >= this.goal) {
        this.state = State.WIN;
        if (this.ui.status) this.ui.status.textContent = "You Win!";
      }
    }
    this.crops = this.crops.filter(c => !c.dead);
    this.crops.forEach(c => c.update(dt));
    const puCollected = this.powerUps.filter(p => aabb(this.player, p));
    if (puCollected.length) {
      puCollected.forEach(p => {
        p.apply(this.player, this);
        p.dead = true;
      });
    }
    this.powerUps = this.powerUps.filter(p => !p.dead);
    this.powerUps.forEach(p => p.update(dt));
    this.syncUI();
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.WIDTH, this.HEIGHT);
    ctx.fillStyle = "#dff0d5";
    ctx.fillRect(0, 0, this.WIDTH, this.HEIGHT);
    ctx.strokeStyle = "#c7e0bd";
    for (let y = TILE; y < this.HEIGHT; y += TILE) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.WIDTH, y); ctx.stroke();
    }
    for (let x = TILE; x < this.WIDTH; x += TILE) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.HEIGHT); ctx.stroke();
    }
    this.crops.forEach(c => c.draw(ctx));
    this.obstacles.forEach(o => o.draw(ctx));
    this.powerUps.forEach(p => p.draw(ctx));
    if (this.player && Number.isFinite(this.player.x) && Number.isFinite(this.player.y)) {
      this.player.draw(ctx);
    } else {
      console.error("Player is undefined or has invalid position in render:", this.player);
    }
    ctx.fillStyle = "#333";
    ctx.font = "16px system-ui, sans-serif";
    if (this.state === State.MENU) ctx.fillText("Press Start to play", 20, 28);
    if (this.state === State.PAUSED) ctx.fillText("Paused (press P)", 20, 28);
    if (this.state === State.GAME_OVER) ctx.fillText("Game Over (Reset)", 20, 28);
    if (this.state === State.WIN) ctx.fillText("You Win! (Reset)", 20, 28);
  }

  dispose() {
    if (this.activePowerUp) clearTimeout(this.activePowerUp);
    if (this.input) this.input.dispose();
    window.removeEventListener("resize", this._onResize);
    if (this.ui.start) this.ui.start.removeEventListener("click", this.start);
    if (this.ui.reset) this.ui.reset.removeEventListener("click", this.reset);
  }
}
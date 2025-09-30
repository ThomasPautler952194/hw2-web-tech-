import { clamp } from "./Game.js";

export class Farmer {
  constructor(x = 432.5, y = 460) {
    this.x = Number.isFinite(x) ? x : 432.5;
    this.y = Number.isFinite(y) ? y : 460;
    this.w = 35;
    this.h = 35;
    this.color = "#5c4033";
    this.speed = 100;
    this.dx = 0;
    this.dy = 0;
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) {
      console.error("Farmer init failed, resetting:", this.x, this.y);
      this.x = 432.5;
      this.y = 460;
    }
    console.log("Farmer initialized at:", this.x, this.y);
  }

  handleInput(input) {
    this.dx = 0;
    this.dy = 0;
    if (input.keys.has("ArrowLeft")) this.dx = -1;
    if (input.keys.has("ArrowRight")) this.dx = 1;
    if (input.keys.has("ArrowUp")) this.dy = -1;
    if (input.keys.has("ArrowDown")) this.dy = 1;
  }

  update(dt, game) {
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) {
      console.error("Farmer position NaN, resetting:", this.x, this.y);
      this.x = game.WIDTH / 2 - this.w / 2;
      this.y = game.HEIGHT - 80;
    }
    const speed = Number.isFinite(this.speed) ? this.speed : 100;
    const newX = this.x + this.dx * speed * dt;
    const newY = this.y + this.dy * speed * dt;
    this.x = clamp(newX, 0, game.WIDTH - this.w);
    this.y = clamp(newY, 0, game.HEIGHT - this.h);
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) {
      console.error("Farmer position NaN after update, resetting:", this.x, this.y);
      this.x = game.WIDTH / 2 - this.w / 2;
      this.y = game.HEIGHT - 80;
    }
  }

  draw(ctx) {
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) {
      console.error("Cannot draw farmer, invalid position:", this.x, this.y);
      return;
    }
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = "#c28e0e";
    ctx.fillRect(this.x + 4, this.y - 6, this.w - 8, 8); 
    ctx.fillRect(this.x + 10, this.y - 18, this.w - 20, 12); 
  }
}
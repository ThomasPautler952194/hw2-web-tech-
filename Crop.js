export const CROP_TYPES = {
  wheat: { color: "#d9a441", value: 1 },
  pumpkin: { color: "#e07a1a", value: 3 },
  golden: { color: "#ff00ff", value: 5 }
};

export class Crop {
  constructor(x, y, type = "wheat") {
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 26;
    this.type = type in CROP_TYPES ? type : "wheat";
    this.sway = Math.random() * Math.PI * 2;
    this.dead = false;
  }

  update(dt) {
    this.sway += dt * 2;
  }

  draw(ctx) {
    const { x, y, w, h } = this;
    ctx.strokeStyle = "#2f7d32";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h);
    ctx.quadraticCurveTo(x + w / 2 + Math.sin(this.sway) * 3, y + h / 2, x + w / 2, y);
    ctx.stroke();
    ctx.fillStyle = CROP_TYPES[this.type].color;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    ctx.font = "10px system-ui, sans-serif";
    ctx.fillText(String(CROP_TYPES[this.type].value), x + w - 8, y + 6);
  }
}

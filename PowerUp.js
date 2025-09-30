export class PowerUp {
  constructor(x, y, kind = "speed") {
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 20;
    this.kind = kind;
    this.dead = false;
    this.duration = 5; // Speed boost lasts 5 seconds
  }

  update(dt) {
    // No movement for power-ups, but can add animation if needed
  }

  draw(ctx) {
    ctx.fillStyle = "#00f";
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = "#fff";
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillText("S", this.x + 5, this.y + 15);
    console.log("Drawing power-up at:", this.x, this.y); // debug
  }

  apply(player, game) {
    if (this.kind === "speed") {
      player.speed = (player.speed || 100) * 2; // Double the speed
      console.log("Applied speed boost, new speed:", player.speed); // debug
      // Set a timeout to revert speed
      game.activePowerUp = setTimeout(() => {
        player.speed = player.speed / 2; // Revert to original speed
        console.log("Speed boost ended, speed:", player.speed); // Debug
      }, this.duration * 1000);
    }
  }
}
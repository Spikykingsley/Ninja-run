export class GameSession {
  private startedAt = 0;
  private score = 0;
  private paused = false;
  start() { this.startedAt = Date.now(); this.score = 0; this.paused = false; }
  addScore(amount = 1) { if (!this.paused) this.score += Math.max(0, Math.floor(amount)); }
  pause() { this.paused = true; }
  resume() { this.paused = false; }
  finish() { return { score: this.score, durationSeconds: Math.max(0, Math.floor((Date.now() - this.startedAt) / 1000)) }; }
}

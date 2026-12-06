export class AngularSpring {
  value = 0;
  velocity = 0;
  target = 0;
  min = -Infinity;
  max = Infinity;
  stiffness = 90;
  damping = 13;

  step(dt: number, bounce: number) {
    const acceleration = this.stiffness * (this.target - this.value) - this.damping * this.velocity;
    this.velocity += acceleration * dt;
    this.value += this.velocity * dt;
    if (this.value < this.min) { this.value = this.min; this.velocity *= bounce; }
    if (this.value > this.max) { this.value = this.max; this.velocity *= bounce; }
  }
}

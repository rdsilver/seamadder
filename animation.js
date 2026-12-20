const defaultSpeed = 8;
const maxSpeed = 32;
const frameBudgetMs = 4;

// At 1×, match the original pace on a 60 Hz screen.
export function createStepper(image, speed, now = () => performance.now()) {
  const requested = Number(speed);
  const multiplier = requested >= 1 && requested <= maxSpeed ? requested : defaultSpeed;
  const seamsPerMs = 60 * multiplier / 1000;
  let previous;
  let remainder = 0;

  return function advance(timestamp) {
    // Limit catch-up to two 60 Hz frames, even after a long background pause.
    const elapsed = Math.min(timestamp - (previous ?? timestamp), 1000 / 30);
    previous = timestamp;
    const due = elapsed * seamsPerMs + remainder;
    const count = Math.round(due);
    remainder = due - count;

    // Drop excess work on slow devices so the next frame can start on time.
    const start = now();
    for (let i = 0; i < count; i++) {
      image.step();
      if (now() - start >= frameBudgetMs) break;
    }
  };
}

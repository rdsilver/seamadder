import assert from 'node:assert/strict';
import test from 'node:test';
import { createStepper } from '../animation.js';

function simulation(speed, stepMs = 0) {
  let steps = 0;
  const image = { step() { steps++; } };
  const advance = createStepper(image, speed, () => steps * stepMs);
  return timestamp => {
    advance(timestamp);
    return steps;
  };
}

test('the first frame shows the portrait and the default rate is independent of refresh rate', () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    const render = simulation(null);
    assert.equal(render(0), 0);
    for (let i = 1; i < hz; i++) render(i * 1000 / hz);
    assert.equal(render(1000), 480);
  }
});

test('speed sets the number of seams per 60 Hz frame', () => {
  const cases = [
    ['1', 1], ['16', 16], ['32', 32],
    ['', 8], ['bad', 8], ['0', 8], ['-1', 8], ['33', 8],
  ];
  for (const [speed, expected] of cases) {
    const render = simulation(speed);
    render(0);
    assert.equal(render(1000 / 60), expected);
  }
});

test('resuming a background tab does not replay all the missed frames', () => {
  const render = simulation('32');
  render(0);
  assert.equal(render(60000), 64);
  assert.equal(render(60000 + 1000 / 60), 96);
});

test('slow frames stop at the time budget and discard unfinished work', () => {
  const render = simulation('8', 2);
  render(0);
  assert.equal(render(1000 / 60), 2);
  assert.equal(render(1000 / 60), 2);
});

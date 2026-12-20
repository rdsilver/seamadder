import assert from 'node:assert/strict';
import test from 'node:test';
import { SeamAdder } from '../seamAdder.js';

function makeImage(rows) {
  const width = rows[0].length;
  const stride = width + rows.length;
  const pixels = new Uint32Array(stride * stride);
  rows.forEach((row, y) => pixels.set(row, y * stride));
  return new SeamAdder(width, rows.length, pixels, stride);
}

function rowsOf({ pixels, stride, width, height }) {
  return Array.from({ length: height }, (_, y) =>
    Array.from(pixels.subarray(y * stride, y * stride + width))
  );
}

function walk(image, ...draws) {
  image.step(() => draws.shift() ?? 0.5);
}

test('a vertical seam duplicates and removes the chosen pixel in each row', () => {
  const rows = [[1, 2, 3], [4, 5, 6]];
  const image = makeImage(rows);
  // Start at the first pixel and move right.
  walk(image, 0, 0, 0.9);
  assert.deepEqual(rowsOf(image), [[1, 1, 2, 3], [4, 5, 5, 6]]);
  walk(image, 0, 0, 0.9);
  assert.deepEqual(rowsOf(image), rows);
});

test('horizontal edits use the column stride and preserve the last pixel', () => {
  const rows = [[1, 2, 3], [4, 5, 6]];
  const image = makeImage(rows);
  walk(image, 0.9, 0, 0.9);
  assert.deepEqual(rowsOf(image), [[1, 2, 3], [1, 5, 6], [4, 5, 6]]);
  walk(image, 0.9, 0, 0.9);
  assert.deepEqual(rowsOf(image), rows);
});

test('changing direction keeps a one-pixel image inside the same buffer', () => {
  const image = makeImage([[0x12345678]]);
  const pixels = image.pixels;
  for (let i = 0; i < 20; i++) {
    image.step(() => 0);
    assert.deepEqual(rowsOf(image), [[0x12345678, 0x12345678]]);
    image.step(() => 0.9);
    assert.deepEqual(rowsOf(image), [[0x12345678]]);
    assert.equal(image.pixels, pixels);
  }
});

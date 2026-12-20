import { SeamAdder } from './seamAdder.js';

const portrait = new Image();
portrait.onload = () => {
  const { width, height } = portrait;
  const canvas = document.getElementById('sketch');
  canvas.width = width;
  canvas.height = height;
  const display = canvas.getContext('2d');

  // Adding and removing alternate, so width + height grows by at most one.
  // Neither side can exceed the original sum while the other is at least one.
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = width + height;
  const context = buffer.getContext('2d');
  context.drawImage(portrait, 0, 0);
  const frame = context.getImageData(0, 0, buffer.width, buffer.height);
  // Move each RGBA pixel as one value, sharing the ImageData storage.
  const pixels = new Uint32Array(frame.data.buffer);
  const image = new SeamAdder(width, height, pixels, frame.width);

  function draw() {
    context.putImageData(frame, 0, 0, 0, 0, image.width, image.height);
    display.drawImage(buffer, 0, 0, image.width, image.height, 0, 0, width, height);
    image.step();
    requestAnimationFrame(draw);
  }

  draw();
};
portrait.src = 'assets/pearlEarring.jpg';

export class SeamAdder {
  constructor(width, height, pixels, stride) {
    this.width = width;
    this.height = height;
    this.pixels = pixels;
    this.stride = stride;
    this.adding = true;
  }

  step(random = Math.random) {
    let horizontal = random() > 0.5;
    // Always leave at least one row and one column.
    if (!this.adding && (horizontal ? this.height : this.width) === 1) {
      horizontal = !horizontal;
    }

    const length = horizontal ? this.width : this.height;
    const limit = horizontal ? this.height : this.width;
    let position = Math.floor(random() * limit);
    let seam = position;
    for (let i = 0; i < length; i++) {
      if (horizontal) {
        this.shiftColumn(i, seam);
      } else {
        this.shiftRow(i, seam);
      }

      // Keep the original random walk, clamping only the sampled position.
      const direction = random();
      if (direction <= 0.33333) position--;
      if (direction >= 0.66666) position++;
      seam = Math.min(limit - 1, Math.max(1, position));
    }

    const delta = this.adding ? 1 : -1;
    if (horizontal) this.height += delta;
    else this.width += delta;
    this.adding = !this.adding;
  }

  shiftRow(y, x) {
    const start = y * this.stride;
    const at = start + x;
    if (this.adding) {
      this.pixels.copyWithin(at + 1, at, start + this.width);
    } else {
      this.pixels.copyWithin(at, at + 1, start + this.width);
    }
  }

  shiftColumn(x, y) {
    const { pixels, stride } = this;
    const at = y * stride + x;
    const end = this.height * stride + x;
    // Copy from the bottom when inserting so we don't overwrite unread pixels.
    if (this.adding) {
      for (let i = end; i > at; i -= stride) pixels[i] = pixels[i - stride];
    } else {
      for (let i = at; i < end - stride; i += stride) pixels[i] = pixels[i + stride];
    }
  }
}

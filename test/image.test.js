import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Image, grayscale, invert, brightness, contrast, blur, sharpen, edgeDetect, threshold, resize, flipH, flipV } from '../src/index.js';

function makeTestImage() {
  const img = new Image(4, 4);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    img.setPixel(x, y, x * 60, y * 60, 128, 255);
  }
  return img;
}

describe('Image', () => {
  it('should create image', () => {
    const img = new Image(10, 10);
    assert.equal(img.width, 10);
    assert.equal(img.data.length, 400);
  });
  it('should get/set pixels', () => {
    const img = new Image(2, 2);
    img.setPixel(0, 0, 255, 0, 0);
    const p = img.getPixel(0, 0);
    assert.equal(p.r, 255);
    assert.equal(p.g, 0);
  });
  it('should create solid', () => {
    const img = Image.solid(3, 3, 100, 200, 50);
    assert.equal(img.getPixel(1, 1).r, 100);
    assert.equal(img.getPixel(1, 1).g, 200);
  });
  it('should clone', () => {
    const img = Image.solid(2, 2, 128, 128, 128);
    const clone = img.clone();
    clone.setPixel(0, 0, 0, 0, 0);
    assert.equal(img.getPixel(0, 0).r, 128); // Original unchanged
  });
});

describe('grayscale', () => {
  it('should convert to grayscale', () => {
    const img = Image.solid(2, 2, 255, 0, 0);
    const gray = grayscale(img);
    const p = gray.getPixel(0, 0);
    assert.equal(p.r, p.g);
    assert.equal(p.g, p.b);
    assert.ok(p.r > 0 && p.r < 255); // Weighted average
  });
});

describe('invert', () => {
  it('should invert colors', () => {
    const img = Image.solid(2, 2, 100, 150, 200);
    const inv = invert(img);
    assert.equal(inv.getPixel(0, 0).r, 155);
    assert.equal(inv.getPixel(0, 0).g, 105);
  });
  it('should be self-inverse', () => {
    const img = Image.solid(2, 2, 100, 150, 200);
    const p = invert(invert(img)).getPixel(0, 0);
    assert.equal(p.r, 100);
  });
});

describe('brightness', () => {
  it('should increase brightness', () => {
    const img = Image.solid(2, 2, 100, 100, 100);
    const bright = brightness(img, 50);
    assert.equal(bright.getPixel(0, 0).r, 150);
  });
  it('should clamp to 255', () => {
    const img = Image.solid(2, 2, 200, 200, 200);
    const bright = brightness(img, 100);
    assert.equal(bright.getPixel(0, 0).r, 255);
  });
});

describe('contrast', () => {
  it('should increase contrast', () => {
    const img = Image.solid(2, 2, 100, 100, 100);
    const c = contrast(img, 2);
    // (100-128)*2+128 = 72
    assert.equal(c.getPixel(0, 0).r, 72);
  });
});

describe('blur', () => {
  it('should not crash', () => {
    const out = blur(makeTestImage());
    assert.equal(out.width, 4);
    assert.equal(out.height, 4);
  });
});

describe('sharpen', () => {
  it('should not crash', () => {
    const out = sharpen(makeTestImage());
    assert.ok(out.width === 4);
  });
});

describe('edgeDetect', () => {
  it('should detect edges', () => {
    const out = edgeDetect(makeTestImage());
    assert.ok(out.width === 4);
  });
});

describe('threshold', () => {
  it('should binarize', () => {
    const img = Image.solid(2, 2, 100, 100, 100);
    const t = threshold(img, 128);
    assert.equal(t.getPixel(0, 0).r, 0); // Below threshold
  });
});

describe('resize', () => {
  it('should resize down', () => {
    const img = Image.solid(10, 10, 128, 128, 128);
    const small = resize(img, 5, 5);
    assert.equal(small.width, 5);
    assert.equal(small.height, 5);
    assert.equal(small.getPixel(0, 0).r, 128);
  });
  it('should resize up', () => {
    const img = Image.solid(2, 2, 200, 200, 200);
    const big = resize(img, 8, 8);
    assert.equal(big.width, 8);
    assert.equal(big.getPixel(4, 4).r, 200);
  });
});

describe('flip', () => {
  it('should flip horizontally', () => {
    const img = new Image(3, 1);
    img.setPixel(0, 0, 255, 0, 0); img.setPixel(2, 0, 0, 0, 255);
    const flipped = flipH(img);
    assert.equal(flipped.getPixel(0, 0).b, 255);
    assert.equal(flipped.getPixel(2, 0).r, 255);
  });
  it('should flip vertically', () => {
    const img = new Image(1, 3);
    img.setPixel(0, 0, 255, 0, 0); img.setPixel(0, 2, 0, 0, 255);
    const flipped = flipV(img);
    assert.equal(flipped.getPixel(0, 0).b, 255);
    assert.equal(flipped.getPixel(0, 2).r, 255);
  });
});

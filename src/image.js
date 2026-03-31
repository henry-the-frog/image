// image.js — Image processing on raw pixel buffers

export class Image {
  constructor(width, height, data) {
    this.width = width;
    this.height = height;
    this.data = data || new Uint8Array(width * height * 4); // RGBA
  }

  getPixel(x, y) {
    const i = (y * this.width + x) * 4;
    return { r: this.data[i], g: this.data[i + 1], b: this.data[i + 2], a: this.data[i + 3] };
  }

  setPixel(x, y, r, g, b, a = 255) {
    const i = (y * this.width + x) * 4;
    this.data[i] = r; this.data[i + 1] = g; this.data[i + 2] = b; this.data[i + 3] = a;
  }

  clone() { return new Image(this.width, this.height, new Uint8Array(this.data)); }

  // Create solid color image
  static solid(w, h, r, g, b, a = 255) {
    const img = new Image(w, h);
    for (let i = 0; i < w * h; i++) { img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = a; }
    return img;
  }
}

export function grayscale(img) {
  const out = img.clone();
  for (let i = 0; i < out.data.length; i += 4) {
    const gray = Math.round(0.299 * out.data[i] + 0.587 * out.data[i + 1] + 0.114 * out.data[i + 2]);
    out.data[i] = out.data[i + 1] = out.data[i + 2] = gray;
  }
  return out;
}

export function invert(img) {
  const out = img.clone();
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = 255 - out.data[i]; out.data[i + 1] = 255 - out.data[i + 1]; out.data[i + 2] = 255 - out.data[i + 2];
  }
  return out;
}

export function brightness(img, amount) {
  const out = img.clone();
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = clamp(out.data[i] + amount);
    out.data[i + 1] = clamp(out.data[i + 1] + amount);
    out.data[i + 2] = clamp(out.data[i + 2] + amount);
  }
  return out;
}

export function contrast(img, factor) {
  const out = img.clone();
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = clamp((out.data[i] - 128) * factor + 128);
    out.data[i + 1] = clamp((out.data[i + 1] - 128) * factor + 128);
    out.data[i + 2] = clamp((out.data[i + 2] - 128) * factor + 128);
  }
  return out;
}

export function convolve(img, kernel) {
  const kSize = Math.sqrt(kernel.length) | 0;
  const half = (kSize - 1) / 2;
  const out = new Image(img.width, img.height);

  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = 0; ky < kSize; ky++) {
        for (let kx = 0; kx < kSize; kx++) {
          const px = Math.min(Math.max(x + kx - half, 0), img.width - 1);
          const py = Math.min(Math.max(y + ky - half, 0), img.height - 1);
          const p = img.getPixel(px, py);
          const w = kernel[ky * kSize + kx];
          r += p.r * w; g += p.g * w; b += p.b * w;
        }
      }
      out.setPixel(x, y, clamp(r), clamp(g), clamp(b), img.getPixel(x, y).a);
    }
  }
  return out;
}

export function blur(img, radius = 1) {
  const size = radius * 2 + 1;
  const weight = 1 / (size * size);
  const kernel = new Array(size * size).fill(weight);
  return convolve(img, kernel);
}

export function sharpen(img) {
  return convolve(img, [0, -1, 0, -1, 5, -1, 0, -1, 0]);
}

export function edgeDetect(img) {
  const gray = grayscale(img);
  return convolve(gray, [-1, -1, -1, -1, 8, -1, -1, -1, -1]);
}

export function threshold(img, level = 128) {
  const gray = grayscale(img);
  const out = gray.clone();
  for (let i = 0; i < out.data.length; i += 4) {
    const v = out.data[i] >= level ? 255 : 0;
    out.data[i] = out.data[i + 1] = out.data[i + 2] = v;
  }
  return out;
}

export function resize(img, newWidth, newHeight) {
  const out = new Image(newWidth, newHeight);
  const xRatio = img.width / newWidth;
  const yRatio = img.height / newHeight;
  for (let y = 0; y < newHeight; y++) {
    for (let x = 0; x < newWidth; x++) {
      const sx = Math.floor(x * xRatio);
      const sy = Math.floor(y * yRatio);
      const p = img.getPixel(sx, sy);
      out.setPixel(x, y, p.r, p.g, p.b, p.a);
    }
  }
  return out;
}

export function flipH(img) {
  const out = new Image(img.width, img.height);
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < img.width; x++) {
      const p = img.getPixel(img.width - 1 - x, y);
      out.setPixel(x, y, p.r, p.g, p.b, p.a);
    }
  return out;
}

export function flipV(img) {
  const out = new Image(img.width, img.height);
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < img.width; x++) {
      const p = img.getPixel(x, img.height - 1 - y);
      out.setPixel(x, y, p.r, p.g, p.b, p.a);
    }
  return out;
}

function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }

/**
 * Multi-layer HTML5 Canvas coloring engine:
 *  - Layer 1 (paintCanvas): Solid colors, glittery fills, brush strokes
 *  - Layer 2 (sparkleCanvas): Live animated twinkling stars masked to sparkly areas
 *  - Layer 3 (lineArtCanvas): Always-crisp coloring book outlines on top
 *  - Layer 4 (fxCanvas): Celebratory tap star-bursts, fairy dust, confetti
 *
 * Includes fast Uint8Array scanline flood fill with 2px anti-halo bleed,
 * Magic Lines (stay-inside-the-lines) brush clipping, smooth stylus/finger
 * Pointer Events drawing, and multi-step undo/redo.
 */

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './pages.js';
import { NORMAL_COLORS, BRUSH_SIZES, hexToRgb, hslToHex } from './palettes.js';
import { soundFX } from './audio.js';

const MAX_HISTORY = 20;

function makeOffscreenCanvas(w = CANVAS_WIDTH, h = CANVAS_HEIGHT) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export class ColoringEngine {
  constructor({ paintCanvas, sparkleCanvas, lineArtCanvas, fxCanvas, onHistoryChange, onDirtyChange }) {
    this.paintCanvas = paintCanvas;
    this.sparkleCanvas = sparkleCanvas;
    this.lineArtCanvas = lineArtCanvas;
    this.fxCanvas = fxCanvas;

    this.paintCtx = paintCanvas.getContext('2d', { willReadFrequently: true });
    this.sparkleCtx = sparkleCanvas.getContext('2d');
    this.lineArtCtx = lineArtCanvas.getContext('2d', { willReadFrequently: true });
    this.fxCtx = fxCanvas.getContext('2d');

    // Set internal logical resolution on all 4 layers
    [paintCanvas, sparkleCanvas, lineArtCanvas, fxCanvas].forEach((c) => {
      c.width = CANVAS_WIDTH;
      c.height = CANVAS_HEIGHT;
    });

    // Offscreen helper canvases
    this.sparkleMaskCanvas = makeOffscreenCanvas();
    this.sparkleMaskCtx = this.sparkleMaskCanvas.getContext('2d', { willReadFrequently: true });

    this.regionMaskCanvas = makeOffscreenCanvas();
    this.regionMaskCtx = this.regionMaskCanvas.getContext('2d', { willReadFrequently: true });

    this.tempCanvas = makeOffscreenCanvas();
    this.tempCtx = this.tempCanvas.getContext('2d');

    // Flood fill buffers
    this.barrierMask = new Uint8Array(CANVAS_WIDTH * CANVAS_HEIGHT);
    this.visitedBuf = new Uint8Array(CANVAS_WIDTH * CANVAS_HEIGHT);
    this.dilatedBuf = new Uint8Array(CANVAS_WIDTH * CANVAS_HEIGHT);
    this.regionImgData = this.regionMaskCtx.createImageData(CANVAS_WIDTH, CANVAS_HEIGHT);

    // State
    this.currentPage = null;
    this.tool = 'fill'; // 'fill' | 'brush' | 'eraser'
    this.color = NORMAL_COLORS[0];
    this.brushRadius = BRUSH_SIZES[1].radius;
    this.magicLines = true;
    this.hasSparkles = false;
    this.rainbowHue = 0;

    // Callbacks
    this.onHistoryChange = onHistoryChange || (() => {});
    this.onDirtyChange = onDirtyChange || (() => {});

    // Undo/Redo history (snapshots of paint + sparkleMask)
    this.history = [];
    this.historyIndex = -1;

    // Per-page saved canvases in memory (only pages actually colored)
    this.pageMemory = new Map();
    this.coloredPages = new Set();
    this.blankPreviewCache = new Map();

    // Cached glitter CanvasPatterns by color id
    this.glitterPatterns = new Map();

    // Pointer drawing state
    this.isDrawing = false;
    this.activePointerId = null;
    this.lastPt = null;
    this.midPt = null;
    this.activeRegionReady = false;
    this.strokeModified = false;

    // Animated sparkle sites + ephemeral FX particles
    this.sparkleSites = this._buildSparkleSites();
    this.particles = [];
    this.rafId = null;

    this._bindEvents();
    this._startLoop();
  }

  _buildSparkleSites() {
    // Evenly distributed jittered grid across 1200 x 900 (~240 sites)
    const sites = [];
    const cols = 20;
    const rows = 15;
    const cellW = CANVAS_WIDTH / cols;
    const cellH = CANVAS_HEIGHT / rows;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        sites.push({
          x: (c + 0.15 + rand() * 0.7) * cellW,
          y: (r + 0.15 + rand() * 0.7) * cellH,
          phase: rand() * Math.PI * 2,
          speed: 1.8 + rand() * 2.4,
          size: 5 + rand() * 8,
          warm: rand() > 0.65,
        });
      }
    }
    return sites;
  }

  _getGlitterPattern(color) {
    if (this.glitterPatterns.has(color.id)) {
      return this.glitterPatterns.get(color.id);
    }

    const size = 256;
    const tile = makeOffscreenCanvas(size, size);
    const ctx = tile.getContext('2d');

    if (color.rainbow) {
      // Seamless-friendly vibrant pastel-festive rainbow diagonal gradient
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0.00, '#ff6b9d');
      grad.addColorStop(0.20, '#ffbe3b');
      grad.addColorStop(0.40, '#3be089');
      grad.addColorStop(0.60, '#3ec4ff');
      grad.addColorStop(0.80, '#b56bff');
      grad.addColorStop(1.00, '#ff6b9d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    } else {
      // Rich metallic sheen base
      const rgb = hexToRgb(color.hex);
      const lighter = `rgb(${Math.min(255, rgb.r + 36)}, ${Math.min(255, rgb.g + 36)}, ${Math.min(255, rgb.b + 36)})`;
      const darker = `rgb(${Math.max(0, rgb.r - 24)}, ${Math.max(0, rgb.g - 24)}, ${Math.max(0, rgb.b - 24)})`;
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, lighter);
      grad.addColorStop(0.5, color.hex);
      grad.addColorStop(0.78, darker);
      grad.addColorStop(1, lighter);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }

    // Deterministic dense faceted glitter flecks
    let seed = color.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const flecks = color.flecks || ['#ffffff'];

    // Layer A: soft metallic micro-grain (900 dots)
    for (let i = 0; i < 900; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      const fr = 0.8 + rand() * 2.1;
      ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
      ctx.globalAlpha = 0.35 + rand() * 0.55;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer B: crisp diamond/hex glitter sequins (190 facets)
    for (let i = 0; i < 190; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      const fr = 1.8 + rand() * 3.2;
      const rot = rand() * Math.PI;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
      ctx.globalAlpha = 0.55 + rand() * 0.45;
      ctx.fillRect(-fr, -fr * 0.72, fr * 2, fr * 1.44);
      ctx.restore();
    }

    // Layer C: tiny bright specular star glints baked into texture (36 stars)
    ctx.globalAlpha = 0.92;
    for (let i = 0; i < 36; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      const fr = 3.2 + rand() * 4.2;
      this._drawFourPointStar(ctx, fx, fy, fr, '#ffffff');
    }

    ctx.globalAlpha = 1;
    const pattern = this.paintCtx.createPattern(tile, 'repeat');
    this.glitterPatterns.set(color.id, pattern);
    return pattern;
  }

  _drawFourPointStar(ctx, cx, cy, r, fillStyle) {
    const inner = r * 0.22;
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + inner, cy - inner, cx + r, cy);
    ctx.quadraticCurveTo(cx + inner, cy + inner, cx, cy + r);
    ctx.quadraticCurveTo(cx - inner, cy + inner, cx - r, cy);
    ctx.quadraticCurveTo(cx - inner, cy - inner, cx, cy - r);
    ctx.closePath();
    ctx.fill();
  }

  /* ========================================================================
     PUBLIC CONTROLS
     ======================================================================== */

  setTool(tool) {
    this.tool = tool;
  }

  setColor(colorObj) {
    this.color = colorObj;
  }

  setBrushRadius(radius) {
    this.brushRadius = radius;
  }

  setMagicLines(enabled) {
    this.magicLines = Boolean(enabled);
  }

  loadPage(page) {
    // Save current page before switching
    if (this.currentPage) {
      this._saveCurrentPageToMemory();
    }

    this.currentPage = page;

    // 1. Render crisp outlines on Layer 3
    this.lineArtCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    page.draw(this.lineArtCtx);

    // 2. Build barrier mask from lineArtCanvas alpha channel
    const lineData = this.lineArtCtx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT).data;
    const total = CANVAS_WIDTH * CANVAS_HEIGHT;
    for (let i = 0; i < total; i++) {
      this.barrierMask[i] = lineData[i * 4 + 3] >= 95 ? 1 : 0;
    }

    // 3. Restore previously painted state for this page, or start crisp white
    const saved = this.pageMemory.get(page.id);
    this.paintCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sparkleMaskCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sparkleCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (saved) {
      this.paintCtx.drawImage(saved.paint, 0, 0);
      this.sparkleMaskCtx.drawImage(saved.sparkleMask, 0, 0);
      this.hasSparkles = saved.hasSparkles;
    } else {
      this.paintCtx.fillStyle = '#ffffff';
      this.paintCtx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      this.hasSparkles = false;
    }

    // 4. Reset undo/redo stack with initial snapshot
    this.history = [];
    this.historyIndex = -1;
    this._pushHistory();
  }

  clearPage() {
    this.paintCtx.fillStyle = '#ffffff';
    this.paintCtx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sparkleMaskCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sparkleCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.hasSparkles = false;
    if (this.currentPage) {
      this.coloredPages.delete(this.currentPage.id);
      this.pageMemory.delete(this.currentPage.id);
    }
    this._pushHistory();
    this.onDirtyChange();
  }

  canUndo() {
    return this.historyIndex > 0;
  }

  canRedo() {
    return this.historyIndex < this.history.length - 1;
  }

  undo() {
    if (!this.canUndo()) return false;
    this.historyIndex -= 1;
    this._restoreSnapshot(this.history[this.historyIndex]);
    soundFX.playUndo();
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.historyIndex += 1;
    this._restoreSnapshot(this.history[this.historyIndex]);
    soundFX.playClick(680);
    return true;
  }

  _pushHistory() {
    // Discard any redo states ahead of current index
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    const paintSnap = makeOffscreenCanvas();
    paintSnap.getContext('2d').drawImage(this.paintCanvas, 0, 0);

    const sparkleSnap = makeOffscreenCanvas();
    if (this.hasSparkles) {
      sparkleSnap.getContext('2d').drawImage(this.sparkleMaskCanvas, 0, 0);
    }

    this.history.push({
      paint: paintSnap,
      sparkleMask: sparkleSnap,
      hasSparkles: this.hasSparkles,
    });

    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    }
    this.historyIndex = this.history.length - 1;
    this.onHistoryChange(this.canUndo(), this.canRedo());
  }

  _restoreSnapshot(snap) {
    this.paintCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.paintCtx.drawImage(snap.paint, 0, 0);
    this.sparkleMaskCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sparkleMaskCtx.drawImage(snap.sparkleMask, 0, 0);
    this.hasSparkles = snap.hasSparkles;
    if (!this.hasSparkles) {
      this.sparkleCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    this._saveCurrentPageToMemory();
    this.onHistoryChange(this.canUndo(), this.canRedo());
    this.onDirtyChange();
  }

  _saveCurrentPageToMemory(markColored = false) {
    if (!this.currentPage) return;
    if (markColored) {
      this.coloredPages.add(this.currentPage.id);
    }
    if (!this.coloredPages.has(this.currentPage.id)) return;
    let entry = this.pageMemory.get(this.currentPage.id);
    if (!entry) {
      entry = {
        paint: makeOffscreenCanvas(),
        sparkleMask: makeOffscreenCanvas(),
        hasSparkles: false,
      };
      this.pageMemory.set(this.currentPage.id, entry);
    }
    const pCtx = entry.paint.getContext('2d');
    pCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    pCtx.drawImage(this.paintCanvas, 0, 0);

    const sCtx = entry.sparkleMask.getContext('2d');
    sCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    sCtx.drawImage(this.sparkleMaskCanvas, 0, 0);
    entry.hasSparkles = this.hasSparkles;
  }

  /**
   * Generates a crisp composited thumbnail or full-res PNG dataURL for a page.
   */
  renderPagePreview(page, width = 320, height = 240) {
    const saved = this.pageMemory.get(page.id);
    const isActive = this.currentPage && this.currentPage.id === page.id;

    if (!saved && !(isActive && this.coloredPages.has(page.id))) {
      const cacheKey = `${page.id}:${width}x${height}`;
      if (this.blankPreviewCache.has(cacheKey)) {
        return this.blankPreviewCache.get(cacheKey);
      }
      const out = makeOffscreenCanvas(width, height);
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      const lineTmp = makeOffscreenCanvas();
      page.draw(lineTmp.getContext('2d'));
      ctx.drawImage(lineTmp, 0, 0, width, height);
      const url = out.toDataURL('image/png');
      this.blankPreviewCache.set(cacheKey, url);
      return url;
    }

    const out = makeOffscreenCanvas(width, height);
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    if (isActive) {
      ctx.drawImage(this.paintCanvas, 0, 0, width, height);
      if (this.hasSparkles) {
        ctx.drawImage(this.sparkleCanvas, 0, 0, width, height);
      }
      ctx.drawImage(this.lineArtCanvas, 0, 0, width, height);
    } else if (saved) {
      ctx.drawImage(saved.paint, 0, 0, width, height);
      const lineTmp = makeOffscreenCanvas();
      page.draw(lineTmp.getContext('2d'));
      ctx.drawImage(lineTmp, 0, 0, width, height);
    }
    return out.toDataURL('image/png');
  }

  hasPageProgress(pageId) {
    return this.coloredPages.has(pageId);
  }

  /**
   * Exports the finished masterpiece (white paper + paint + crisp sparkles + outlines) as PNG.
   */
  exportPNG() {
    const out = makeOffscreenCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.drawImage(this.paintCanvas, 0, 0);

    if (this.hasSparkles) {
      // Render bright static sparkle glints masked inside sparkleMaskCanvas
      const glintLayer = makeOffscreenCanvas();
      const gCtx = glintLayer.getContext('2d');
      for (const site of this.sparkleSites) {
        this._drawFourPointStar(gCtx, site.x, site.y, site.size * 0.95, site.warm ? '#fff9d6' : '#ffffff');
      }
      gCtx.globalCompositeOperation = 'destination-in';
      gCtx.drawImage(this.sparkleMaskCanvas, 0, 0);
      ctx.drawImage(glintLayer, 0, 0);
    }

    ctx.drawImage(this.lineArtCanvas, 0, 0);
    return out.toDataURL('image/png');
  }

  triggerCelebration() {
    const colors = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ffffff'];
    for (let i = 0; i < 65; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 11;
      this.particles.push({
        x: CANVAS_WIDTH * (0.2 + Math.random() * 0.6),
        y: CANVAS_HEIGHT * (0.35 + Math.random() * 0.3),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        gravity: 0.24,
        size: 7 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        star: Math.random() > 0.35,
      });
    }
  }

  /* ========================================================================
     SCANLINE FLOOD FILL + REGION MASK
     ======================================================================== */

  _findOpenStartPixel(x, y) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || xi >= CANVAS_WIDTH || yi < 0 || yi >= CANVAS_HEIGHT) return null;
    if (this.barrierMask[yi * CANVAS_WIDTH + xi] === 0) return { x: xi, y: yi };

    // Tiny 3px radius forgiveness for little fingers tapping right on the edge of an outline
    for (let r = 1; r <= 3; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = xi + dx;
          const ny = yi + dy;
          if (nx >= 0 && nx < CANVAS_WIDTH && ny >= 0 && ny < CANVAS_HEIGHT) {
            if (this.barrierMask[ny * CANVAS_WIDTH + nx] === 0) {
              return { x: nx, y: ny };
            }
          }
        }
      }
    }
    return null;
  }

  /**
   * Computes a watertight filled region mask (with 2px anti-halo dilation) into `regionMaskCanvas`.
   * Returns bounding box `{ minX, minY, maxX, maxY }` or `null` if tapped on a wall.
   */
  _computeRegionMask(startX, startY) {
    const open = this._findOpenStartPixel(startX, startY);
    if (!open) return null;

    const W = CANVAS_WIDTH;
    const H = CANVAS_HEIGHT;
    const barrier = this.barrierMask;
    const visited = this.visitedBuf;
    visited.fill(0);

    const stack = [open.x, open.y];
    let minX = open.x;
    let maxX = open.x;
    let minY = open.y;
    let maxY = open.y;

    while (stack.length > 0) {
      const y = stack.pop();
      let x = stack.pop();
      const rowOffset = y * W;

      if (visited[rowOffset + x] || barrier[rowOffset + x]) continue;

      // Move to left boundary of span
      while (x > 0 && !barrier[rowOffset + x - 1] && !visited[rowOffset + x - 1]) {
        x--;
      }

      let spanAbove = false;
      let spanBelow = false;

      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      while (x < W && !barrier[rowOffset + x] && !visited[rowOffset + x]) {
        visited[rowOffset + x] = 1;

        if (y > 0) {
          const upIdx = rowOffset - W + x;
          const upOpen = !barrier[upIdx] && !visited[upIdx];
          if (!spanAbove && upOpen) {
            stack.push(x, y - 1);
            spanAbove = true;
          } else if (spanAbove && !upOpen) {
            spanAbove = false;
          }
        }

        if (y < H - 1) {
          const dnIdx = rowOffset + W + x;
          const dnOpen = !barrier[dnIdx] && !visited[dnIdx];
          if (!spanBelow && dnOpen) {
            stack.push(x, y + 1);
            spanBelow = true;
          } else if (spanBelow && !dnOpen) {
            spanBelow = false;
          }
        }

        x++;
      }

      if (x - 1 > maxX) maxX = x - 1;
    }

    // Expand bounding box by 2px for anti-halo dilation underneath the 7px outline
    const bMinX = Math.max(0, minX - 2);
    const bMinY = Math.max(0, minY - 2);
    const bMaxX = Math.min(W - 1, maxX + 2);
    const bMaxY = Math.min(H - 1, maxY + 2);

    const dilated = this.dilatedBuf;
    const data = this.regionImgData.data;

    // Clear regionMaskCanvas first
    this.regionMaskCtx.clearRect(0, 0, W, H);

    // 2px dilation inside the bounding box so zero white fringe ever appears
    for (let y = bMinY; y <= bMaxY; y++) {
      const row = y * W;
      const y1 = Math.max(0, y - 2);
      const y2 = Math.min(H - 1, y + 2);
      for (let x = bMinX; x <= bMaxX; x++) {
        let on = visited[row + x];
        if (!on) {
          // Check 8-neighborhood at distance 1 and 4-neighborhood at distance 2
          const xL = Math.max(0, x - 1);
          const xR = Math.min(W - 1, x + 1);
          const yU = Math.max(0, y - 1);
          const yD = Math.min(H - 1, y + 1);
          const xL2 = Math.max(0, x - 2);
          const xR2 = Math.min(W - 1, x + 2);

          if (
            visited[row + xL] || visited[row + xR] ||
            visited[yU * W + x] || visited[yD * W + x] ||
            visited[yU * W + xL] || visited[yU * W + xR] ||
            visited[yD * W + xL] || visited[yD * W + xR] ||
            visited[row + xL2] || visited[row + xR2] ||
            visited[y1 * W + x] || visited[y2 * W + x]
          ) {
            on = 1;
          }
        }
        dilated[row + x] = on;
        const p = (row + x) * 4;
        if (on) {
          data[p] = 255;
          data[p + 1] = 255;
          data[p + 2] = 255;
          data[p + 3] = 255;
        } else {
          data[p + 3] = 0;
        }
      }
    }

    this.regionMaskCtx.putImageData(
      this.regionImgData,
      0,
      0,
      bMinX,
      bMinY,
      bMaxX - bMinX + 1,
      bMaxY - bMinY + 1
    );

    return { minX: bMinX, minY: bMinY, maxX: bMaxX, maxY: bMaxY };
  }

  _performFloodFill(x, y) {
    const bounds = this._computeRegionMask(x, y);
    if (!bounds) return;

    const bw = bounds.maxX - bounds.minX + 1;
    const bh = bounds.maxY - bounds.minY + 1;

    // Paint the filled shape onto tempCanvas
    const tCtx = this.tempCtx;
    tCtx.save();
    tCtx.clearRect(bounds.minX, bounds.minY, bw, bh);
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.drawImage(
      this.regionMaskCanvas,
      bounds.minX, bounds.minY, bw, bh,
      bounds.minX, bounds.minY, bw, bh
    );
    tCtx.globalCompositeOperation = 'source-in';

    if (this.color.sparkly) {
      tCtx.fillStyle = this._getGlitterPattern(this.color);
      tCtx.fillRect(bounds.minX, bounds.minY, bw, bh);
    } else {
      tCtx.fillStyle = this.color.hex;
      tCtx.fillRect(bounds.minX, bounds.minY, bw, bh);
    }
    tCtx.restore();

    // Stamp onto paintCanvas
    this.paintCtx.drawImage(
      this.tempCanvas,
      bounds.minX, bounds.minY, bw, bh,
      bounds.minX, bounds.minY, bw, bh
    );

    // Update sparkleMaskCanvas
    this.sparkleMaskCtx.save();
    if (this.color.sparkly) {
      this.sparkleMaskCtx.globalCompositeOperation = 'source-over';
      this.sparkleMaskCtx.drawImage(
        this.regionMaskCanvas,
        bounds.minX, bounds.minY, bw, bh,
        bounds.minX, bounds.minY, bw, bh
      );
      this.hasSparkles = true;
    } else {
      this.sparkleMaskCtx.globalCompositeOperation = 'destination-out';
      this.sparkleMaskCtx.drawImage(
        this.regionMaskCanvas,
        bounds.minX, bounds.minY, bw, bh,
        bounds.minX, bounds.minY, bw, bh
      );
    }
    this.sparkleMaskCtx.restore();

    // Celebratory star-burst at tap point!
    this._spawnTapBurst(x, y, this.color);
    soundFX.playFill(Boolean(this.color.sparkly));

    this._pushHistory();
    this._saveCurrentPageToMemory(true);
    this.onDirtyChange();
  }

  /* ========================================================================
     FINGER / STYLUS FREEHAND BRUSH & ERASER
     ======================================================================== */

  _stampSegment(p0, p1, p2, radius) {
    // Bounding box of the quadratic curve segment + brush radius padding
    const pad = Math.ceil(radius) + 6;
    const minX = Math.max(0, Math.floor(Math.min(p0.x, p1.x, p2.x) - pad));
    const minY = Math.max(0, Math.floor(Math.min(p0.y, p1.y, p2.y) - pad));
    const maxX = Math.min(CANVAS_WIDTH - 1, Math.ceil(Math.max(p0.x, p1.x, p2.x) + pad));
    const maxY = Math.min(CANVAS_HEIGHT - 1, Math.ceil(Math.max(p0.y, p1.y, p2.y) + pad));
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    if (bw <= 0 || bh <= 0) return;

    const isEraser = this.tool === 'eraser';
    const isSparkly = !isEraser && Boolean(this.color.sparkly);
    const clipToRegion = !isEraser && this.magicLines && this.activeRegionReady;

    // 1. Draw the stroke geometry onto tempCanvas
    const tCtx = this.tempCtx;
    tCtx.save();
    tCtx.clearRect(minX, minY, bw, bh);
    tCtx.lineCap = 'round';
    tCtx.lineJoin = 'round';
    tCtx.lineWidth = radius * 2;

    if (isEraser) {
      tCtx.strokeStyle = '#ffffff';
    } else if (isSparkly) {
      if (this.color.rainbow) {
        this.rainbowHue = (this.rainbowHue + 4.5) % 360;
        tCtx.strokeStyle = hslToHex(this.rainbowHue, 90, 62);
      } else {
        tCtx.strokeStyle = this._getGlitterPattern(this.color);
      }
    } else {
      tCtx.strokeStyle = this.color.hex;
    }

    tCtx.beginPath();
    tCtx.moveTo(p0.x, p0.y);
    tCtx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
    tCtx.stroke();

    // If rainbow sparkly, overlay bright glitter flecks right inside the stroke
    if (isSparkly && this.color.rainbow) {
      tCtx.globalCompositeOperation = 'source-atop';
      const flecks = this.color.flecks;
      const count = Math.max(4, Math.round(radius * 0.45));
      for (let i = 0; i < count; i++) {
        const t = Math.random();
        const cx = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
        const cy = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * radius * 0.85;
        tCtx.fillStyle = flecks[Math.floor(Math.random() * flecks.length)];
        tCtx.beginPath();
        tCtx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 1.4 + Math.random() * 2.2, 0, Math.PI * 2);
        tCtx.fill();
      }
      tCtx.globalCompositeOperation = 'source-over';
    }

    // If Magic Lines is ON, intersect stroke cleanly with the touched region mask!
    if (clipToRegion) {
      tCtx.globalCompositeOperation = 'destination-in';
      tCtx.drawImage(
        this.regionMaskCanvas,
        minX, minY, bw, bh,
        minX, minY, bw, bh
      );
    }
    tCtx.restore();

    // 2. Composite stroke onto paintCanvas
    this.paintCtx.drawImage(
      this.tempCanvas,
      minX, minY, bw, bh,
      minX, minY, bw, bh
    );

    // 3. Update sparkleMaskCanvas
    this.sparkleMaskCtx.save();
    if (isSparkly) {
      this.sparkleMaskCtx.globalCompositeOperation = 'source-over';
      this.sparkleMaskCtx.drawImage(
        this.tempCanvas,
        minX, minY, bw, bh,
        minX, minY, bw, bh
      );
      this.hasSparkles = true;
    } else {
      // Normal paint OR eraser removes sparkles where applied
      this.sparkleMaskCtx.globalCompositeOperation = 'destination-out';
      this.sparkleMaskCtx.drawImage(
        this.tempCanvas,
        minX, minY, bw, bh,
        minX, minY, bw, bh
      );
    }
    this.sparkleMaskCtx.restore();

    // 4. Fairy dust trail while brushing with a sparkly color!
    if (isSparkly && Math.random() < 0.65) {
      this._spawnBrushSparkle(p2.x, p2.y, this.color);
      soundFX.playSparkleTick();
    }

    this.strokeModified = true;
  }

  /* ========================================================================
     POINTER EVENTS (FINGER, STYLUS, MOUSE)
     ======================================================================== */

  _getCanvasPoint(e) {
    const rect = this.paintCanvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      pressure: e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5,
      pointerType: e.pointerType,
    };
  }

  _effectiveRadius(pt) {
    if (this.tool === 'eraser') {
      return Math.max(18, this.brushRadius * 1.15);
    }
    if (pt.pointerType === 'pen') {
      // Subtle, kid-friendly Apple Pencil / stylus pressure modulation
      const factor = 0.65 + Math.min(1, Math.max(0, pt.pressure)) * 0.7;
      return this.brushRadius * factor;
    }
    return this.brushRadius;
  }

  _bindEvents() {
    const target = this.paintCanvas;

    target.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      target.setPointerCapture(e.pointerId);

      const pt = this._getCanvasPoint(e);

      if (this.tool === 'fill') {
        this._performFloodFill(pt.x, pt.y);
        return;
      }

      // Brush or Eraser
      this.isDrawing = true;
      this.activePointerId = e.pointerId;
      this.strokeModified = false;
      this.lastPt = pt;
      this.midPt = pt;
      this.activeRegionReady = false;

      if (this.tool === 'brush' && this.magicLines) {
        const bounds = this._computeRegionMask(pt.x, pt.y);
        this.activeRegionReady = Boolean(bounds);
      }

      // Stamp an initial dot so single taps also paint!
      if (this.tool === 'eraser' || !this.magicLines || this.activeRegionReady) {
        const r = this._effectiveRadius(pt);
        this._stampSegment(pt, pt, { x: pt.x + 0.01, y: pt.y + 0.01 }, r);
      }
    });

    target.addEventListener('pointermove', (e) => {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      e.preventDefault();

      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      for (const ev of events) {
        const pt = this._getCanvasPoint(ev);

        // If Magic Lines is on and initial touch landed directly on a line, lock onto the first open region entered
        if (this.tool === 'brush' && this.magicLines && !this.activeRegionReady) {
          const bounds = this._computeRegionMask(pt.x, pt.y);
          if (bounds) {
            this.activeRegionReady = true;
            this.lastPt = pt;
            this.midPt = pt;
          } else {
            continue;
          }
        }

        const newMid = {
          x: (this.lastPt.x + pt.x) * 0.5,
          y: (this.lastPt.y + pt.y) * 0.5,
        };
        const r = this._effectiveRadius(pt);
        this._stampSegment(this.midPt, this.lastPt, newMid, r);

        this.lastPt = pt;
        this.midPt = newMid;
      }
    });

    const finishStroke = (e) => {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      this.isDrawing = false;
      this.activePointerId = null;
      this.activeRegionReady = false;

      if (this.strokeModified) {
        this._pushHistory();
        this._saveCurrentPageToMemory(true);
        this.onDirtyChange();
      }
    };

    target.addEventListener('pointerup', finishStroke);
    target.addEventListener('pointercancel', finishStroke);
  }

  /* ========================================================================
     PARTICLES & LIVE TWINKLING SPARKLE LOOP
     ======================================================================== */

  _spawnTapBurst(x, y, color) {
    const count = color.sparkly ? 22 : 11;
    const palette = color.sparkly
      ? (color.flecks || ['#ffffff', '#ffe066'])
      : [color.hex, '#ffffff', '#ffe066'];

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 2.4 + Math.random() * (color.sparkly ? 6.5 : 4.2);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity: 0.08,
        size: color.sparkly ? 5 + Math.random() * 8 : 4 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.028 + Math.random() * 0.02,
        star: color.sparkly || Math.random() > 0.45,
      });
    }
  }

  _spawnBrushSparkle(x, y, color) {
    const palette = color.flecks || ['#ffffff', '#ffe885'];
    this.particles.push({
      x: x + (Math.random() - 0.5) * this.brushRadius,
      y: y + (Math.random() - 0.5) * this.brushRadius,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -0.6 - Math.random() * 1.6,
      gravity: 0.02,
      size: 4 + Math.random() * 6,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.95,
      decay: 0.036 + Math.random() * 0.02,
      star: true,
    });
  }

  _startLoop() {
    const tick = (nowMs) => {
      const t = nowMs * 0.001;

      // 1. Live twinkling sparkles strictly masked inside sparkly painted areas
      if (this.hasSparkles) {
        const sCtx = this.sparkleCtx;
        sCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        sCtx.globalCompositeOperation = 'source-over';

        for (let i = 0; i < this.sparkleSites.length; i++) {
          const site = this.sparkleSites[i];
          const wave = Math.sin(t * site.speed + site.phase);
          if (wave <= 0.12) continue;

          const intensity = Math.pow((wave - 0.12) / 0.88, 2.2);
          const r = site.size * (0.45 + 0.85 * intensity);

          sCtx.globalAlpha = 0.25 + 0.75 * intensity;
          this._drawFourPointStar(sCtx, site.x, site.y, r, site.warm ? '#fff7c2' : '#ffffff');

          if (intensity > 0.55) {
            sCtx.beginPath();
            sCtx.arc(site.x, site.y, r * 0.26, 0, Math.PI * 2);
            sCtx.fillStyle = '#ffffff';
            sCtx.fill();
          }
        }

        sCtx.globalAlpha = 1;
        sCtx.globalCompositeOperation = 'destination-in';
        sCtx.drawImage(this.sparkleMaskCanvas, 0, 0);
        sCtx.globalCompositeOperation = 'source-over';
      }

      // 2. Ephemeral FX particles (fill bursts, fairy dust, confetti)
      if (this.particles.length > 0) {
        const fCtx = this.fxCtx;
        fCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            this.particles.splice(i, 1);
            continue;
          }

          fCtx.globalAlpha = p.alpha;
          if (p.star) {
            this._drawFourPointStar(fCtx, p.x, p.y, p.size, p.color);
          } else {
            fCtx.fillStyle = p.color;
            fCtx.beginPath();
            fCtx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
            fCtx.fill();
          }
        }
        fCtx.globalAlpha = 1;
      } else {
        // Ensure fxCanvas is clean after last particle fades
        if (this._fxHadParticles) {
          this.fxCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
      }
      this._fxHadParticles = this.particles.length > 0;

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }
}

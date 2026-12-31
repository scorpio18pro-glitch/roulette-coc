/**
 * High-DPI Canvas Roulette Wheel Engine
 * Supports real unit WebP icons + names (mode='unit') and dynamic quantities (mode='quantity').
 */

const TWO_PI = Math.PI * 2;
const POINTER_ANGLE = -Math.PI / 2; // 12 o'clock

const UNIT_SLICE_COLORS = ['#141925', '#1C2333', '#161C29', '#20283A'];
const QTY_SLICE_COLORS = ['#17131D', '#22171A', '#191C26', '#261A16'];

function normalizeAngle(rad) {
  return ((rad % TWO_PI) + TWO_PI) % TWO_PI;
}

export class RouletteWheel {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ mode: 'unit' | 'quantity', imageCache?: Map<string, HTMLImageElement>, onTick?: (pitch: number) => void }} options
   */
  constructor(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = options.mode;
    this.imageCache = options.imageCache || new Map();
    this.onTick = options.onTick || (() => {});

    this.items = [];
    this.rotation = 0;
    this.isSpinning = false;
    this.highlightIndex = -1;
    this.emptyMessage = 'EN ATTENTE';
    this._rafId = null;

    this._setupResize();
  }

  _setupResize() {
    const resize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const size = Math.max(220, Math.min(rect.width, 380));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.logicalSize = size;
      this.canvas.width = Math.round(size * dpr);
      this.canvas.height = Math.round(size * dpr);
      this.canvas.style.width = `${size}px`;
      this.canvas.style.height = `${size}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    };

    resize();
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(resize);
      this._ro.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }
  }

  setItems(items, emptyMessage = 'EN ATTENTE') {
    this.items = items || [];
    this.emptyMessage = emptyMessage;
    this.highlightIndex = -1;
    this.draw();
  }

  setHighlight(index) {
    this.highlightIndex = index;
    this.draw();
  }

  /**
   * Spins the wheel and resolves with the selected item.
   * @param {{ durationMs?: number, forcedIndex?: number }} opts
   * @returns {Promise<{ item: any, index: number } | null>}
   */
  spin(opts = {}) {
    if (this.isSpinning || this.items.length === 0) {
      return Promise.resolve(null);
    }

    const count = this.items.length;
    const durationMs = opts.durationMs || 2600;
    const targetIndex =
      typeof opts.forcedIndex === 'number' && opts.forcedIndex >= 0 && opts.forcedIndex < count
        ? opts.forcedIndex
        : Math.floor(Math.random() * count);

    this.isSpinning = true;
    this.highlightIndex = -1;

    const sliceAngle = TWO_PI / count;
    // Slight natural randomness inside the middle 65% of the winning wedge
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.62;
    const sliceCenterLocal = targetIndex * sliceAngle + sliceAngle / 2 + jitter;

    // We want: rotation + sliceCenterLocal ≡ POINTER_ANGLE (mod 2π)
    const desiredFinalMod = normalizeAngle(POINTER_ANGLE - sliceCenterLocal);
    const currentMod = normalizeAngle(this.rotation);
    let deltaToTarget = desiredFinalMod - currentMod;
    if (deltaToTarget <= 0) deltaToTarget += TWO_PI;

    const extraSpins = (5 + Math.floor(Math.random() * 3)) * TWO_PI;
    const startRotation = this.rotation;
    const totalDelta = extraSpins + deltaToTarget;
    const startTime = performance.now();

    let lastNotch = Math.floor(normalizeAngle(POINTER_ANGLE - startRotation) / sliceAngle);

    return new Promise((resolve) => {
      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        // Smooth quartic ease-out for satisfying suspenseful deceleration
        const eased = 1 - Math.pow(1 - t, 4);

        this.rotation = startRotation + totalDelta * eased;

        // Trigger tick sound when crossing a slice boundary under the pointer
        const currentNotch = Math.floor(normalizeAngle(POINTER_ANGLE - this.rotation) / sliceAngle);
        if (currentNotch !== lastNotch) {
          lastNotch = currentNotch;
          const speedFactor = 0.88 + (1 - t) * 0.35;
          this.onTick(speedFactor);
        }

        this.draw();

        if (t < 1) {
          this._rafId = requestAnimationFrame(step);
        } else {
          this.rotation = startRotation + totalDelta;
          this.isSpinning = false;
          this.highlightIndex = targetIndex;
          this.draw();
          resolve({ item: this.items[targetIndex], index: targetIndex });
        }
      };

      this._rafId = requestAnimationFrame(step);
    });
  }

  cancelSpin() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.isSpinning = false;
  }

  draw() {
    const ctx = this.ctx;
    const size = this.logicalSize || 300;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    // Outer metallic ring glow
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, TWO_PI);
    ctx.fillStyle = '#0D1119';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = this.mode === 'unit' ? 'rgba(232, 184, 75, 0.45)' : 'rgba(229, 57, 53, 0.48)';
    ctx.stroke();
    ctx.restore();

    if (this.items.length === 0) {
      this._drawEmptyState(ctx, cx, cy, radius);
      return;
    }

    const count = this.items.length;
    const sliceAngle = TWO_PI / count;
    const palette = this.mode === 'unit' ? UNIT_SLICE_COLORS : QTY_SLICE_COLORS;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.rotation);

    for (let i = 0; i < count; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const isWinner = i === this.highlightIndex;

      // Wedge fill
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      if (isWinner) {
        ctx.fillStyle = this.mode === 'unit' ? '#332811' : '#3B1517';
      } else {
        ctx.fillStyle = palette[i % palette.length];
      }
      ctx.fill();

      // Subtle wedge separator
      ctx.lineWidth = isWinner ? 2 : 1;
      ctx.strokeStyle = isWinner
        ? (this.mode === 'unit' ? '#F5C95A' : '#EF4444')
        : 'rgba(255, 255, 255, 0.08)';
      ctx.stroke();

      // Accent outer arc strip per slice
      ctx.beginPath();
      ctx.arc(0, 0, radius - 3, startAngle + 0.01, endAngle - 0.01);
      ctx.lineWidth = 5;
      if (this.mode === 'unit') {
        const unit = this.items[i];
        ctx.strokeStyle = isWinner
          ? '#F5C95A'
          : unit.isSuper
            ? 'rgba(249, 115, 22, 0.85)'
            : unit.type === 'dark'
              ? 'rgba(155, 93, 229, 0.65)'
              : 'rgba(232, 184, 75, 0.55)';
      } else {
        ctx.strokeStyle = isWinner
          ? '#FF5252'
          : i % 2 === 0
            ? 'rgba(229, 57, 53, 0.65)'
            : 'rgba(232, 184, 75, 0.55)';
      }
      ctx.stroke();

      // Slice content
      ctx.save();
      const midAngle = startAngle + sliceAngle / 2;
      ctx.rotate(midAngle);

      if (this.mode === 'unit') {
        this._drawUnitSliceContent(ctx, this.items[i], radius, count, isWinner);
      } else {
        this._drawQuantitySliceContent(ctx, this.items[i], radius, count, isWinner);
      }

      ctx.restore();
    }

    ctx.restore();

    // Inner rim ticks
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TWO_PI);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.stroke();
    ctx.restore();

    // Center hub
    this._drawCenterHub(ctx, cx, cy, radius);
  }

  _drawUnitSliceContent(ctx, unit, radius, count, isWinner) {
    // Dynamically scale icon & text based on number of slices
    const iconSize = count <= 8 ? 38 : count <= 14 ? 30 : count <= 20 ? 24 : 20;
    const iconDist = radius * 0.74;

    const img = this.imageCache.get(unit.id);
    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.min(iconSize / img.naturalWidth, iconSize / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      ctx.save();
      ctx.translate(iconDist, 0);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    // Label positioned between hub and icon
    const fontSize = count <= 10 ? 12 : count <= 16 ? 10.5 : 9.2;
    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = isWinner ? '#FDE68A' : '#E5E9F2';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const maxLabelWidth = radius * 0.44;
    let label = unit.nameFr;
    if (ctx.measureText(label).width > maxLabelWidth) {
      while (label.length > 3 && ctx.measureText(`${label}.`).width > maxLabelWidth) {
        label = label.slice(0, -1);
      }
      label = `${label}.`;
    }

    ctx.fillText(label, iconDist - iconSize / 2 - 6, 0);
  }

  _drawQuantitySliceContent(ctx, qtyItem, radius, count, isWinner) {
    const fontSize = count <= 8 ? 20 : count <= 12 ? 16 : 13.5;
    ctx.font = `700 ${fontSize}px Rajdhani, Inter, sans-serif`;
    ctx.fillStyle = isWinner ? '#FFFFFF' : '#F3F4F6';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`x${qtyItem.qty}`, radius * 0.84, count <= 10 ? -6 : 0);

    if (count <= 12) {
      ctx.font = `600 10px Inter, system-ui, sans-serif`;
      ctx.fillStyle = isWinner ? '#FCA5A5' : '#94A3B8';
      ctx.fillText(`${qtyItem.totalSpace} pl.`, radius * 0.84, 9);
    }
  }

  _drawCenterHub(ctx, cx, cy, radius) {
    const hubRadius = Math.max(22, radius * 0.16);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, TWO_PI);
    const grad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, hubRadius);
    grad.addColorStop(0, '#2A3245');
    grad.addColorStop(1, '#0F131C');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = this.mode === 'unit' ? '#E8B84B' : '#E53935';
    ctx.stroke();

    // Inner dot
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, TWO_PI);
    ctx.fillStyle = this.mode === 'unit' ? '#F5C95A' : '#EF4444';
    ctx.fill();
    ctx.restore();
  }

  _drawEmptyState(ctx, cx, cy, radius) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TWO_PI);
    ctx.fillStyle = '#111520';
    ctx.fill();
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 14px Rajdhani, Inter, sans-serif';
    ctx.fillStyle = '#8B95A7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.emptyMessage, cx, cy);
    ctx.restore();
  }
}

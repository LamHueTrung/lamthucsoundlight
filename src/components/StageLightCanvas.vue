<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';

const canvasRef = ref<HTMLCanvasElement | null>(null);
const { activeLightingTheme } = useQuoteEstimator();

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

let rafId: number | null = null;
let width = 0;
let height = 0;
let dpr = 1;
let motes: DustMote[] = [];
let scrollRatio = 0;
let smoothScrollRatio = 0;
let isReducedMotion = false;

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '245, 158, 11';
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

function initMotes(): void {
  const isMobile = width < 768;
  const count = isMobile ? 22 : 46;
  motes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.6 + 0.5,
    vx: (Math.random() - 0.5) * 0.16,
    vy: -(Math.random() * 0.22 + 0.06),
    alpha: Math.random() * 0.35 + 0.12,
    phase: Math.random() * Math.PI * 2,
  }));
}

function resizeCanvas(): void {
  const canvas = canvasRef.value;
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  initMotes();
}

function handleScroll(): void {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
}

function drawBeam(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  angleRad: number,
  length: number,
  spreadRad: number,
  rgb: string,
  intensity: number
): void {
  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(angleRad);

  const halfWidth = Math.tan(spreadRad) * length;
  const grad = ctx.createLinearGradient(0, 0, 0, length);
  grad.addColorStop(0, `rgba(${rgb}, ${intensity})`);
  grad.addColorStop(0.32, `rgba(${rgb}, ${intensity * 0.42})`);
  grad.addColorStop(0.75, `rgba(${rgb}, ${intensity * 0.1})`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);

  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(6, 0);
  ctx.lineTo(halfWidth, length);
  ctx.lineTo(-halfWidth, length);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Lamp source halo on truss
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
  halo.addColorStop(0, `rgba(255, 250, 235, ${intensity * 1.4})`);
  halo.addColorStop(0.35, `rgba(${rgb}, ${intensity * 0.65})`);
  halo.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function render(now: number): void {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const t = now * 0.00045;
  smoothScrollRatio += (scrollRatio - smoothScrollRatio) * 0.08;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  // Use additive blending for realistic stage light intersection
  ctx.globalCompositeOperation = 'lighter';

  const theme = activeLightingTheme.value;
  const primaryRgb = hexToRgb(theme.beamColors[0] || '#F59E0B');
  const secondaryRgb = hexToRgb(theme.beamColors[1] || '#FDE68A');
  const amberRgb = '245, 158, 11';

  const beamLength = Math.max(height * 1.18, width * 0.85);
  const sweepOffset = (smoothScrollRatio - 0.5) * 0.52;
  const isMobile = width < 768;

  const beams = isMobile
    ? [
        { x: width * 0.16, baseAngle: -0.26, wave: 0.16, rgb: amberRgb, alpha: 0.28 },
        { x: width * 0.5, baseAngle: 0.04, wave: -0.14, rgb: primaryRgb, alpha: 0.24 },
        { x: width * 0.84, baseAngle: 0.26, wave: 0.16, rgb: secondaryRgb, alpha: 0.26 },
      ]
    : [
        { x: width * 0.12, baseAngle: -0.36, wave: 0.16, rgb: amberRgb, alpha: 0.26 },
        { x: width * 0.36, baseAngle: -0.12, wave: -0.13, rgb: primaryRgb, alpha: 0.22 },
        { x: width * 0.64, baseAngle: 0.12, wave: 0.13, rgb: secondaryRgb, alpha: 0.22 },
        { x: width * 0.88, baseAngle: 0.36, wave: -0.16, rgb: amberRgb, alpha: 0.26 },
      ];

  beams.forEach((b, idx) => {
    const idleMotion = isReducedMotion ? 0 : Math.sin(t + idx * 1.35) * b.wave;
    const angle = b.baseAngle + idleMotion + sweepOffset * (idx % 2 === 0 ? 1 : -1);
    drawBeam(ctx, b.x, 56, angle, beamLength, isMobile ? 0.14 : 0.1, b.rgb, b.alpha);
  });

  // Atmospheric stage haze dust motes
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < motes.length; i++) {
    const m = motes[i];
    if (!isReducedMotion) {
      m.x += m.vx + Math.sin(t * 2 + m.phase) * 0.08;
      m.y += m.vy;
      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;
    }

    const twinkle = isReducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * 3.5 + m.phase);
    ctx.fillStyle = `rgba(253, 230, 138, ${(m.alpha * twinkle).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!isReducedMotion) {
    rafId = window.requestAnimationFrame(render);
  }
}

onMounted(() => {
  isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  resizeCanvas();
  handleScroll();

  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });

  rafId = window.requestAnimationFrame(render);
});

onUnmounted(() => {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
  }
  window.removeEventListener('resize', resizeCanvas);
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-0 opacity-90"
    aria-hidden="true"
  />
</template>

import { useEffect, useRef, type RefObject } from 'react';

interface HeroRibbonProps {
  scene: RefObject<HTMLElement>;
  layout: RefObject<HTMLDivElement>;
  slot: RefObject<HTMLDivElement>;
}

interface RibbonFrame {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
}

// Project nested cross-sections around a bending central axis. Advancing the
// phase carries the nearest rings past the viewer while new rings enter at depth.
function paintRibbon(ctx: CanvasRenderingContext2D, frame: RibbonFrame, progress: number) {
  const { width, height } = frame;
  const advance = progress * progress;
  const centerX = frame.centerX + (width * .5 - frame.centerX) * advance;
  const centerY = frame.centerY + (height * .49 - frame.centerY) * advance;
  const radiusX = frame.radiusX + (width * .84 - frame.radiusX) * advance;
  const radiusY = frame.radiusY + (height * .85 - frame.radiusY) * advance;
  const travel = progress * 6;
  const phase = travel - Math.floor(travel);
  const ringCount = 30;
  const segments = 80;
  const rails: Path2D[] = [];
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(radiusX, radiusY);
  const ink = ctx.createLinearGradient(-1, -.45, 1, .6);
  ink.addColorStop(0, '#86868B');
  ink.addColorStop(.28, '#0071E3');
  ink.addColorStop(.56, '#0066CC');
  ink.addColorStop(.84, '#86868B');
  ink.addColorStop(1, '#0071E3');
  ctx.strokeStyle = ink;

  for (let ring = 0; ring <= ringCount; ring++) {
    const depth = (ring + phase) / ringCount;
    const radius = .042 * Math.exp(depth * 3.66);
    const twist = depth * 2.4 - travel * .08;
    const bendX = (1 - depth) * .14 * Math.sin(twist + .8);
    const bendY = (1 - depth) * .22 * Math.cos(twist);
    ctx.beginPath();
    for (let step = 0; step <= segments; step++) {
      const angle = step * Math.PI * 2 / segments;
      const fold = 1 + .15 * Math.cos(3 * angle - twist * 2) + .07 * Math.sin(2 * angle + twist);
      const x = bendX + radius * fold * Math.cos(angle);
      const y = bendY + radius * fold * Math.sin(angle);
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      if (step < segments && step % 5 === 0) {
        const rail = step / 5;
        if (ring === 0) {
          rails[rail] = new Path2D();
          rails[rail].moveTo(x, y);
        } else rails[rail].lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.lineWidth = (1 + depth * .65) / radiusX;
    ctx.globalAlpha = Math.min(1, depth * 9) * .86;
    ctx.stroke();
  }

  ctx.lineWidth = .8 / radiusX;
  ctx.globalAlpha = .26;
  for (const rail of rails) ctx.stroke(rail);

  // Feather the perimeter so passing rings leave the scene without popping.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  const edge = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.25);
  edge.addColorStop(0, 'black');
  edge.addColorStop(.67, 'black');
  edge.addColorStop(1, 'transparent');
  ctx.fillStyle = edge;
  ctx.fillRect(-4, -4, 8, 8);
  ctx.restore();
}

export default function HeroRibbon({ scene, layout, slot }: HeroRibbonProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const section = scene.current;
    const content = layout.current;
    const anchor = slot.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx || !section || !content || !anchor) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)');
    let frame: RibbonFrame;
    let pending = 0;
    let lastProgress = -1;
    let start = 0;
    let distance = 1;

    const draw = () => {
      pending = 0;
      const progress = motion.matches ? Math.max(0, Math.min(1, (window.scrollY - start) / distance)) : 0;
      if (progress === lastProgress) return;
      lastProgress = progress;
      paintRibbon(ctx, frame, progress);
    };

    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(draw);
    };

    const measure = () => {
      section.toggleAttribute('data-depth-motion', motion.matches);
      const bounds = content.getBoundingClientRect();
      const art = anchor.getBoundingClientRect();
      const sceneBounds = section.getBoundingClientRect();
      const width = sceneBounds.width;
      const height = bounds.height;
      if (!width || !height) return;
      section.style.setProperty('--intro-height', height + 'px');
      const density = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.round(width * density);
      element.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      frame = {
        width, height,
        centerX: art.left - sceneBounds.left + art.width * .48,
        centerY: art.top - bounds.top + art.height * .51,
        radiusX: art.width * .46,
        radiusY: Math.min(art.height * .46, art.width * .49),
      };
      const stickyTop = parseFloat(getComputedStyle(element).top) || 0;
      start = window.scrollY + sceneBounds.top - stickyTop;
      distance = Math.max(1, sceneBounds.height - height);
      lastProgress = -1;
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(content);
    observer.observe(section);
    observer.observe(anchor);
    motion.addEventListener('change', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', measure);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(pending);
      section.removeAttribute('data-depth-motion');
      section.style.removeProperty('--intro-height');
    };
  }, [scene, layout, slot]);

  return <div className="intro-depth" aria-hidden="true"><canvas ref={canvas} className="hero-ribbon" /></div>;
}

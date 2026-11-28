import { useEffect, useRef } from 'react';
import './EducationJourney.css';

const chapters = [
  { year: '2021', title: 'SSLC', detail: 'Secondary school · Karnataka Board', result: '83%' },
  { year: '2023', title: 'PUC in Science', detail: 'Pre-university, science stream · Karnataka Board', result: '82%' },
  { year: '2026', title: 'Bachelor of Computer Applications', detail: 'Chetana BCA & BBA College · RCUB University', result: 'CGPA 8.67/10' },
];
const STEPS = chapters.length + 1; // the opening title is step one
const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

interface Streak { x: number; y: number; z: number; hue: number }
const HUES = ['59 91 219', '123 63 196', '194 51 143', '76 110 245'];

export default function EducationJourney() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current, canvas = canvasRef.current, step = stepRef.current;
    const ctx = canvas?.getContext('2d');
    if (!track || !canvas || !ctx || !step) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.toggleAttribute('data-still', still);
    const panels = Array.from(track.querySelectorAll<HTMLElement>('[data-chapter]'));
    const dashes = Array.from(track.querySelectorAll<HTMLElement>('.journey-dash'));

    let W = 1, H = 1, dpr = 1, trackTop = 0, distance = 1;
    // Fewer streaks on small or touch screens keeps the canvas cheap on phones.
    const light = window.matchMedia('(max-width: 760px), (hover: none)').matches;
    const streaks: Streak[] = Array.from({ length: light ? 130 : 220 }, () => spawn(Math.random()));
    function spawn(z: number): Streak {
      const angle = Math.random() * Math.PI * 2;
      const radius = .08 + Math.random() * .95;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, z, hue: Math.floor(Math.random() * HUES.length) };
    }

    const size = () => {
      dpr = Math.min(window.devicePixelRatio, light ? 1.5 : 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      const rect = track.getBoundingClientRect();
      trackTop = rect.top + window.scrollY;
      distance = Math.max(0, track.offsetHeight - window.innerHeight);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    };

    let raw = 0, eased = 0, last = performance.now(), raf = 0, visible = false, shown = -1;
    const read = () => {
      raw = distance > 0 ? clamp((window.scrollY - trackTop) / distance) : 0;
    };

    const draw = (speed: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Translucent fill leaves a short afterglow, so fast travel smears into streaks.
      ctx.fillStyle = `rgb(8 8 10 / ${still ? 1 : clamp(.2 + .6 * (1 - speed / 2.2), .2, .85)})`;
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, focal = Math.max(W, H) * .55;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * .32);
      glow.addColorStop(0, `rgb(90 70 200 / ${(.1 + Math.min(speed, 2) * .025).toFixed(3)})`);
      glow.addColorStop(1, 'rgb(90 70 200 / 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.lineCap = 'round';
      for (const s of streaks) {
        const prevZ = s.z;
        s.z -= speed * dt * .6;
        if (s.z <= .03) { Object.assign(s, spawn(1)); continue; }
        const tail = Math.min(1, prevZ + .02 + speed * .09);
        const x1 = cx + (s.x / s.z) * focal, y1 = cy + (s.y / s.z) * focal;
        const x0 = cx + (s.x / tail) * focal, y0 = cy + (s.y / tail) * focal;
        const near = 1 - s.z;
        ctx.strokeStyle = `rgb(${HUES[s.hue]} / ${(near * near * .9).toFixed(3)})`;
        ctx.lineWidth = .6 + near * near * 5;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    };

    const paint = (now: number) => {
      // Frame timestamps can be slightly older than the last recorded time; never go negative.
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      const before = eased;
      eased += (raw - eased) * (1 - Math.pow(.002, dt));
      if (Math.abs(raw - eased) < .0001) eased = raw;

      // Each chapter holds for a stretch of scroll, then the camera travels to the next.
      // A little extra distance at the end lets the final chapter rest before the page moves on.
      const pos = Math.min(STEPS - 1, eased * (STEPS - 1 + .45));
      const base = Math.min(STEPS - 2, Math.floor(pos));
      const frac = pos - base;
      const travel = clamp((frac - .28) / .5);
      const smooth = travel * travel * (3 - 2 * travel);
      const at = base + smooth;
      if (!still) panels.forEach((panel, i) => {
        const d = at - i; // <0: still ahead in the distance, >0: flown past
        const opacity = clamp(1 - Math.abs(d) * 1.7);
        panel.style.opacity = opacity.toFixed(3);
        panel.style.transform = `translate(-50%, -50%) scale(${Math.pow(2.4, d).toFixed(4)})`;
        panel.style.visibility = opacity > .01 ? 'visible' : 'hidden';
      });
      const current = Math.round(at);
      if (current !== shown) {
        shown = current;
        step.textContent = pad(current + 1);
        dashes.forEach((dash, i) => dash.toggleAttribute('data-on', i <= current));
      }
      // Warp speed peaks mid-journey between chapters, plus a push from the scroll itself.
      const scrollPush = Math.min(1.2, Math.abs(eased - before) / Math.max(dt, .001) * 6);
      const speed = still ? 0 : .12 + Math.sin(Math.PI * travel) * 1.9 + scrollPush;
      draw(speed, dt);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      read();
      paint(now);
      if (!still) raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    watch.observe(track);
    const sizes = new ResizeObserver(() => { size(); read(); paint(performance.now()); });
    sizes.observe(canvas);
    size(); read(); eased = raw; paint(performance.now());
    return () => { cancelAnimationFrame(raf); watch.disconnect(); sizes.disconnect(); };
  }, []);

  return (
    <section ref={trackRef} id="education" className="journey-warp" aria-labelledby="journey-title">
      <div className="journey-stage">
        <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />
        <div className="journey-panel journey-intro" data-chapter="">
          <p className="journey-kicker">My journey</p>
          <h2 id="journey-title">From Basavan Bagewadi to a BCA degree — the chapters that made me a developer.</h2>
          <p className="journey-hint" aria-hidden="true">Scroll to travel</p>
        </div>
        <ol className="journey-chapters">
          {chapters.map(({ year, title, detail, result }, i) => (
            <li key={year} className="journey-panel" data-chapter="">
              <p className="journey-kicker"><span>Chapter {pad(i + 1)}</span> {year}</p>
              <h3>{title}</h3>
              <p className="journey-detail">{detail}</p>
              <p className="journey-result">{result}</p>
            </li>
          ))}
        </ol>
        <div className="journey-progress" aria-hidden="true">
          <span className="journey-count"><b ref={stepRef}>01</b> / {pad(STEPS)}</span>
          <span className="journey-dashes">{Array.from({ length: STEPS }, (_, i) => <i key={i} className="journey-dash" />)}</span>
        </div>
      </div>
    </section>
  );
}

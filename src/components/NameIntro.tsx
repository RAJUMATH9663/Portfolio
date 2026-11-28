import { useEffect, useRef } from 'react';
import type * as ThreeTypes from './tunnelThree';
import './NameIntro.css';

type THREE = typeof ThreeTypes;

const NAME = 'RAJASHEKHAR';
// The middle "H": its crossbar is the solid band the camera flies into.
const FOCUS_INDEX = 5;
const FONT = '"Arial Black", "Segoe UI Black", "Helvetica Neue", Arial, sans-serif';
const STEPS = 4;

const IMAGES = [
  '/images/tunnel/freight-1.webp', '/images/tunnel/heeding-1.webp', '/images/tunnel/lockai-1.webp',
  '/images/tunnel/freight-2.webp', '/images/tunnel/heeding-2.webp', '/images/tunnel/lockai-2.webp',
  '/images/tunnel/freight-3.webp', '/images/tunnel/heeding-3.webp', '/images/tunnel/lockai-3.webp',
];
const ACCENTS = ['#7b3fc4', '#e07b12', '#11843f', '#e2a400', '#d4341c', '#0b55b3'];
const DARKS = ['#0b0b0d', '#0e0e11', '#09090a', '#101013'];

const SEGMENT = .9;
const SEGMENTS = 30;
const LENGTH = SEGMENT * SEGMENTS;
const ROWS = 3; // cells up each side wall
const COLS = 4; // cells across floor and ceiling

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const pad = (n: number) => String(n).padStart(2, '0');

// Deterministic so the tunnel looks the same on every visit.
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

interface Cell { mesh: ThreeTypes.Mesh; aspect: number; image?: number }

function buildTunnel(THREE: THREE, scene: ThreeTypes.Scene) {
  const random = seeded(7);
  const segments: ThreeTypes.Group[] = [];
  const cells: Cell[] = [];
  const sideGeo = new THREE.PlaneGeometry(SEGMENT, 2 / ROWS);
  const flatGeo = new THREE.PlaneGeometry(2 / COLS, SEGMENT);
  const darkMats = DARKS.map((color) => new THREE.MeshBasicMaterial({ color }));
  const accentMats = ACCENTS.map((color) => new THREE.MeshBasicMaterial({ color }));
  const lineMat = new THREE.LineBasicMaterial({ color: '#34343a' });
  const tunnel = new THREE.Group();
  scene.add(tunnel);

  const pick = (aspect: number) => {
    const roll = random();
    const cell: Cell = { mesh: new THREE.Mesh(), aspect };
    if (roll < .085) cell.image = Math.floor(random() * IMAGES.length);
    else if (roll < .2) cell.mesh.material = accentMats[Math.floor(random() * accentMats.length)];
    else cell.mesh.material = darkMats[Math.floor(random() * darkMats.length)];
    cells.push(cell);
    return cell.mesh;
  };

  // One rectangular ring of lines at the front of every segment.
  const ring = new THREE.BufferGeometry().setFromPoints([
    [-1, -1], [1, -1], [1, -1], [1, 1], [1, 1], [-1, 1], [-1, 1], [-1, -1],
  ].map(([x, y]) => new THREE.Vector3(x * .997, y * .997, 0)));

  for (let s = 0; s < SEGMENTS; s++) {
    const group = new THREE.Group();
    const mid = -SEGMENT / 2;
    for (let r = 0; r < ROWS; r++) {
      const y = -1 + (r + .5) * (2 / ROWS);
      const left = pick(SEGMENT / (2 / ROWS));
      left.geometry = sideGeo; left.position.set(-1, y, mid); left.rotation.y = Math.PI / 2;
      const right = pick(SEGMENT / (2 / ROWS));
      right.geometry = sideGeo; right.position.set(1, y, mid); right.rotation.y = -Math.PI / 2;
      group.add(left, right);
    }
    for (let c = 0; c < COLS; c++) {
      const x = -1 + (c + .5) * (2 / COLS);
      const floor = pick((2 / COLS) / SEGMENT);
      floor.geometry = flatGeo; floor.position.set(x, -1, mid); floor.rotation.x = -Math.PI / 2;
      const ceiling = pick((2 / COLS) / SEGMENT);
      ceiling.geometry = flatGeo; ceiling.position.set(x, 1, mid); ceiling.rotation.x = Math.PI / 2;
      group.add(floor, ceiling);
    }
    group.add(new THREE.LineSegments(ring, lineMat));
    tunnel.add(group);
    segments.push(group);
  }

  // Lines running the full length of the tunnel along every cell boundary.
  const rails: ThreeTypes.Vector3[] = [];
  const rail = (x: number, y: number) => rails.push(new THREE.Vector3(x, y, 2), new THREE.Vector3(x, y, -LENGTH));
  for (let r = 1; r < ROWS; r++) {
    const y = -1 + r * (2 / ROWS);
    rail(-.997, y); rail(.997, y);
  }
  for (let c = 1; c < COLS; c++) {
    const x = -1 + c * (2 / COLS);
    rail(x, -.997); rail(x, .997);
  }
  tunnel.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rails), lineMat));

  // Images crop to their cell ("cover") and share one GPU upload per file.
  const loader = new THREE.TextureLoader();
  const imageMats: ThreeTypes.MeshBasicMaterial[] = [];
  const textures: ThreeTypes.Texture[] = [];
  let disposed = false;

  const loadImages = () => {
    if (disposed) return;
    IMAGES.forEach((src, index) => {
      const users = cells.filter((cell) => cell.image === index);
      if (!users.length) return;
      users.forEach((cell) => { cell.mesh.material = darkMats[0]; });
      loader.load(src, (texture) => {
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace = THREE.SRGBColorSpace;
        textures.push(texture);
        const img = texture.image as { width: number; height: number };
        const imageAspect = img.width / img.height;
        users.forEach((cell) => {
          const map = texture.clone();
          textures.push(map);
          if (imageAspect > cell.aspect) {
            map.repeat.set(cell.aspect / imageAspect, 1);
            map.offset.set((1 - map.repeat.x) / 2, 0);
          } else {
            map.repeat.set(1, imageAspect / cell.aspect);
            map.offset.set(0, (1 - map.repeat.y) / 2);
          }
          const material = new THREE.MeshBasicMaterial({ map });
          imageMats.push(material);
          cell.mesh.material = material;
        });
      });
    });
  };

  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) {
    ric(loadImages, { timeout: 600 });
  } else {
    globalThis.setTimeout(loadImages, 80);
  }

  const dispose = () => {
    disposed = true;
    sideGeo.dispose(); flatGeo.dispose(); ring.dispose(); lineMat.dispose();
    [...darkMats, ...accentMats, ...imageMats].forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };
  return { tunnel, segments, dispose };
}

export default function NameIntro() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const glyphsRef = useRef<SVGGElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current;
    const svg = svgRef.current, text = textRef.current, glyphs = glyphsRef.current;
    const light = lightRef.current, step = stepRef.current, bar = barRef.current;
    if (!track || !stage || !canvas || !svg || !text || !glyphs || !light || !step || !bar) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.toggleAttribute('data-still', still);

    // Phones and touch devices render at a lower pixel ratio without antialiasing.
    const lite = window.matchMedia('(max-width: 760px), (hover: none)').matches;
    const measure = document.createElement('canvas').getContext('2d')!;
    let W = 1, H = 1, focusX = 0, focusY = 0, fullScale = 40;
    let trackTop = 0, scrollDistance = 1;
    let progress = 0, eased = 0, travel = 0, last = performance.now();
    let pointerX = 0, pointerY = 0, lookX = 0, lookY = 0;
    let raf = 0, visible = true, shownStep = 0, unmounted = false;

    let renderer: ThreeTypes.WebGLRenderer | null = null;
    let scene: ThreeTypes.Scene | null = null;
    let camera: ThreeTypes.PerspectiveCamera | null = null;
    let tunnelObj: ReturnType<typeof buildTunnel> | null = null;

    // Only touch the DOM when a value actually changes: re-setting the same mask
    // or style each frame still costs the browser a re-raster of the huge glyphs.
    const cache = new Map<string, string>();
    const changed = (key: string, value: string) => {
      if (cache.get(key) === value) return false;
      cache.set(key, value);
      return true;
    };

    const readScroll = () => {
      progress = scrollDistance > 0 ? clamp((window.scrollY - trackTop) / scrollDistance) : 0;
    };

    const paint = (now: number, force = false) => {
      // Frame timestamps can be slightly older than the last recorded time; never go negative.
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      // A touch of inertia so the zoom glides between wheel ticks.
      eased += (progress - eased) * (force ? 1 : 1 - Math.pow(.0009, dt));
      if (Math.abs(progress - eased) < .0002) eased = progress;
      const p = still ? 0 : eased;

      // 1. Fly into the H. Constant-rate zoom feels like steady forward motion.
      const zoom = clamp((p - .04) / .6);
      const z = Math.pow(zoom, 1.5);
      const scale = Math.exp(Math.log(fullScale) * z);
      const anchorX = focusX + (W / 2 - focusX) * z;
      const anchorY = focusY + (H / 2 - focusY) * z;
      const inside = zoom >= 1;
      const glyphMove = `translate(${anchorX.toFixed(2)} ${anchorY.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${(-focusX).toFixed(2)} ${(-focusY).toFixed(2)})`;
      if (!inside && changed('glyphs', glyphMove)) glyphs.setAttribute('transform', glyphMove);
      if (changed('inside', String(inside))) {
        svg.style.visibility = inside ? 'hidden' : 'visible';
        stage.toggleAttribute('data-inside', inside);
      }

      // 2. Open into the site: the end of the tunnel becomes a hole that grows
      // until the portfolio underneath fills the screen. It completes a little
      // before the pin releases so "#home" links (which stop short by the
      // header's height) still land on a fully open view.
      const open = clamp((p - .86) / .11);
      const radius = open * open * (Math.hypot(W, H) / 2 + 160);
      const hole = open > 0 ? `radial-gradient(circle at 50% 50%, transparent ${radius.toFixed(1)}px, #000 ${(radius + 1.5).toFixed(1)}px)` : '';
      if (changed('hole', hole)) {
        stage.style.maskImage = hole;
        stage.style.webkitMaskImage = hole;
        light.style.transform = `translate3d(-50%, -50%, 0) scale(${(radius / 66).toFixed(4)})`;
        light.style.opacity = clamp(open * 6).toFixed(3);
        stage.toggleAttribute('data-opening', open > 0);
        stage.toggleAttribute('data-open', open >= 1);
      }

      // Camera: idle drift plus a surge as the tunnel nears its end.
      if (renderer && scene && camera && tunnelObj && open < 1) {
        if (!still) travel += dt * (.32 + clamp((p - .6) / .3) * 5);
        const depth = travel + p * 22;
        tunnelObj.segments.forEach((group, i) => {
          const offset = ((i * SEGMENT - depth) % LENGTH + LENGTH) % LENGTH;
          group.position.z = -offset + SEGMENT;
        });
        lookX += (pointerX - lookX) * .05;
        lookY += (pointerY - lookY) * .05;
        camera.rotation.set(lookY * .06, -lookX * .09, 0);
        renderer.render(scene, camera);
      }

      const current = Math.min(STEPS, Math.floor(p * STEPS) + 1);
      if (current !== shownStep) { shownStep = current; step.textContent = pad(current); }
      const barScale = `scaleX(${p.toFixed(4)})`;
      if (changed('bar', barScale)) bar.style.transform = barScale;
      const fade = clamp(1 - (p - .84) / .06).toFixed(3);
      if (changed('fade', fade)) track.style.setProperty('--intro-fade', fade);
    };

    // Layout of the name, measured with the same font the SVG mask uses.
    const layout = () => {
      cache.clear();
      W = stage.clientWidth;
      H = stage.clientHeight;
      const rect = track.getBoundingClientRect();
      trackTop = rect.top + window.scrollY;
      scrollDistance = Math.max(0, track.offsetHeight - window.innerHeight);

      if (renderer && camera && tunnelObj) {
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        tunnelObj.tunnel.scale.x = clamp(W / H, .62, 2.4);
      }
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

      measure.font = `900 100px ${FONT}`;
      const tracking = -3.5;
      const widths = Array.from(NAME, (ch) => measure.measureText(ch).width);
      const natural = widths.reduce((a, b) => a + b, 0) + tracking * (NAME.length - 1);
      const size = Math.min(100 * (W * .94) / natural, H * .5 / .72);
      const k = size / 100;
      measure.font = `900 ${size}px ${FONT}`;
      const cap = measure.measureText('H').actualBoundingBoxAscent;
      const baseline = H / 2 + cap / 2;
      const xs: number[] = [];
      let x = (W - natural * k) / 2;
      widths.forEach((w) => { xs.push(x); x += (w + tracking) * k; });
      text.setAttribute('x', xs.map((v) => v.toFixed(2)).join(' '));
      text.setAttribute('y', baseline.toFixed(2));
      text.setAttribute('font-size', size.toFixed(2));

      // Find the H crossbar: the longest solid run down the glyph's centre column.
      const glyphW = Math.ceil(widths[FOCUS_INDEX] * k), glyphH = Math.ceil(cap + 4);
      const probe = document.createElement('canvas');
      probe.width = Math.max(1, glyphW); probe.height = Math.max(1, glyphH);
      const pctx = probe.getContext('2d', { willReadFrequently: true })!;
      pctx.font = `900 ${size}px ${FONT}`;
      pctx.fillText(NAME[FOCUS_INDEX], 0, cap + 2);
      const column = Math.floor(glyphW / 2);
      const data = pctx.getImageData(column, 0, 1, glyphH).data;
      let best = 0, bestStart = 0, run = 0;
      for (let y = 0; y < glyphH; y++) {
        if (data[y * 4 + 3] > 128) {
          run++;
          if (run > best) { best = run; bestStart = y - run + 1; }
        } else run = 0;
      }
      if (!best) { best = cap * .18; bestStart = cap * .41 + 2; }
      focusX = xs[FOCUS_INDEX] + glyphW / 2;
      focusY = baseline - (cap + 2) + bestStart + best / 2;
      fullScale = (H / best) * 1.25;
      readScroll();
      paint(performance.now(), true);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      readScroll();
      paint(now);
      if (!still) raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    const onPointer = (event: PointerEvent) => {
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    watch.observe(track);

    let layoutRaf = 0;
    const scheduleLayout = () => {
      if (!layoutRaf) layoutRaf = requestAnimationFrame(() => { layoutRaf = 0; layout(); });
    };
    const sizes = new ResizeObserver(scheduleLayout);
    sizes.observe(stage);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', start, { passive: true });
    layout();
    eased = progress;
    document.fonts?.ready.then(scheduleLayout);
    start();

    // Load Three.js asynchronously after first paint so it does not block FCP.
    const initWebGL = () => {
      import('./tunnelThree').then((THREE) => {
        if (unmounted) return;
        try {
          renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
        } catch {
          track.setAttribute('data-no-webgl', '');
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 2));
        renderer.setClearColor('#070708');
        scene = new THREE.Scene();
        scene.fog = new THREE.Fog('#070708', 2.5, 21);
        camera = new THREE.PerspectiveCamera(68, W / H || 1, .05, 40);
        tunnelObj = buildTunnel(THREE, scene);
        renderer.setSize(W, H, false);
        tunnelObj.tunnel.scale.x = clamp(W / H, .62, 2.4);
        canvas.setAttribute('data-ready', '');
        paint(performance.now(), true);
        start();
      }).catch(() => {
        if (!unmounted) track.setAttribute('data-no-webgl', '');
      });
    };

    // Start the 3D tunnel on the visitor's first interaction (the intro asks them to
    // scroll), or after a few idle seconds. Compiling WebGL shaders and building the
    // tunnel is one long main-thread task on phones; keeping it out of page load keeps
    // the first screen responsive. Until then the letters show the solid-ink fallback.
    const WAKE = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const;
    let initTimer = 0, woken = false;
    const wake = () => {
      if (woken) return;
      woken = true;
      WAKE.forEach((type) => window.removeEventListener(type, wake));
      window.clearTimeout(initTimer);
      initWebGL();
    };
    WAKE.forEach((type) => window.addEventListener(type, wake, { passive: true, once: true }));
    initTimer = window.setTimeout(wake, 8000);

    return () => {
      unmounted = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(layoutRaf);
      window.clearTimeout(initTimer);
      WAKE.forEach((type) => window.removeEventListener(type, wake));
      watch.disconnect();
      sizes.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', start);
      tunnelObj?.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div ref={trackRef} className="name-intro" role="region" aria-label="Intro">
      <div ref={stageRef} className="name-intro-stage">
        <canvas ref={canvasRef} className="name-intro-tunnel" aria-hidden="true" />
        <svg ref={svgRef} className="name-intro-mask" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <mask id="name-intro-mask" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
              <rect x="-50%" y="-50%" width="200%" height="200%" fill="white" />
              <g ref={glyphsRef}>
                <text ref={textRef} fill="black" fontFamily={FONT} fontWeight={900}>{NAME}</text>
              </g>
            </mask>
          </defs>
          <rect className="name-intro-paper" x="-50%" y="-50%" width="200%" height="200%" mask="url(#name-intro-mask)" />
        </svg>
        <div ref={lightRef} className="name-intro-light" aria-hidden="true" />
        <div className="name-intro-hud">
          <p className="name-intro-hint" aria-hidden="true">Scroll to enter</p>
          <div className="name-intro-steps" aria-hidden="true">
            <span ref={stepRef}>01</span>
            <span className="name-intro-bar"><span ref={barRef} /></span>
            <span>{pad(STEPS)}</span>
          </div>
          <a className="name-intro-skip" href="#home">Skip intro</a>
        </div>
      </div>
    </div>
  );
}

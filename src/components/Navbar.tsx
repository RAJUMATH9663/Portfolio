import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import './Navbar.css';

// Each link lights up while any of its sections is under the middle of the screen.
const LINKS = [
  { label: 'About', href: '#about', sections: ['about', 'education', 'certifications'] },
  { label: 'Skills', href: '#skills', sections: ['skills'] },
  { label: 'Projects', href: '#projects', sections: ['projects', 'delivered'] },
  { label: 'Research', href: '#research', sections: ['research'] },
  { label: 'Experience', href: '#experience', sections: ['experience'] },
];
// Sections with dark backgrounds; the bar switches to dark glass over them.
const DARK = ['#education', '#projects', '#contact'];
const pad = (n: number) => String(n).padStart(2, '0');

export default function Navbar() {
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  // Scroll: progress line, hide-on-scroll-down, dark/light tone and the active section.
  useEffect(() => {
    const nav = bar.current;
    if (!nav) return;
    let lastY = window.scrollY, pending = 0, lastProbe = 0;
    const darkEls = () => DARK.map((sel) => document.querySelector(sel)).filter(Boolean) as Element[];
    const groups = LINKS.map(({ sections }) => sections);
    // Reads first, writes last, so a frame never forces an extra layout pass.
    const paint = (now: number) => {
      pending = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const focused = nav.matches(':focus-within');

      // Section and background checks are cheap but not needed every frame.
      let tone: string | null = null, index: number | null = null;
      if (now - lastProbe > 100) {
        lastProbe = now;
        const probe = 40, mid = window.innerHeight * .45;
        const intro = document.querySelector('.name-intro-stage[data-inside]');
        const overDark = darkEls().some((el) => {
          const box = el.getBoundingClientRect();
          return box.top <= probe && box.bottom >= probe;
        }) || Boolean(intro && intro.getBoundingClientRect().bottom > probe);
        tone = overDark ? 'dark' : 'light';
        index = groups.findIndex((ids) => ids.some((id) => {
          const el = document.getElementById(id);
          if (!el) return false;
          const box = el.getBoundingClientRect();
          return box.top <= mid && box.bottom > mid;
        }));
      }

      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        nav.toggleAttribute('data-hidden', delta > 0 && y > 160 && !focused && !nav.hasAttribute('data-open'));
        lastY = y;
      }
      nav.toggleAttribute('data-scrolled', y > 24);
      if (tone !== null && nav.dataset.tone !== tone) nav.dataset.tone = tone;
      if (index !== null) { const next = index; setActive((prev) => (prev === next ? prev : next)); }
      // If this frame skipped the checks, run them once more after scrolling stops.
      window.clearTimeout(settle);
      if (tone === null) settle = window.setTimeout(request, 140);
    };
    let settle = 0;
    const request = () => { if (!pending) pending = requestAnimationFrame(paint); };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    paint(performance.now());
    return () => {
      cancelAnimationFrame(pending);
      window.clearTimeout(settle);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  // Slide the highlight pill under the active link.
  useEffect(() => {
    const row = list.current;
    if (!row) return;
    let raf = 0;
    const place = () => {
      raf = 0;
      const link = active >= 0 ? (row.querySelectorAll('a')[active] as HTMLElement | undefined) : undefined;
      const left = link ? link.offsetLeft : 0;
      const width = link ? link.offsetWidth : 0;
      row.style.setProperty('--ix', `${left}px`);
      row.style.setProperty('--iw', `${width}px`);
      row.toggleAttribute('data-has-active', Boolean(link));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
    schedule();
    const sizes = new ResizeObserver(schedule);
    sizes.observe(row);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
    };
  }, [active]);

  // Mobile menu: close on Escape, on outside tap, and lock page scroll while open.
  useEffect(() => {
    const nav = bar.current;
    nav?.toggleAttribute('data-open', open);
    if (!open) return;
    nav?.removeAttribute('data-hidden');
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    const onDown = (event: PointerEvent) => { if (nav && !nav.contains(event.target as Node)) setOpen(false); };
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.documentElement.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <header ref={bar} className="nav" data-tone="light">
      <nav className="nav-pill" aria-label="Main navigation">
        <a className="nav-brand" href="#home" aria-label="Rajashekhar I Matapati, home" onClick={() => setOpen(false)}>
          <span className="nav-logo" aria-hidden="true">RM</span>
          <span className="nav-name" aria-hidden="true">Rajashekhar<span>.</span></span>
        </a>

        <div ref={list} className="nav-links">
          <span className="nav-indicator" aria-hidden="true" />
          {LINKS.map(({ label, href }, i) => (
            <a key={href} href={href} aria-current={i === active ? 'true' : undefined}>{label}</a>
          ))}
        </div>

        <div className="nav-end">
          <a className="nav-cta" href="#contact">
            <i className="nav-dot" aria-hidden="true" />
            <span>Contact</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="nav-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <span /><span />
          </button>
        </div>
        <span className="nav-progress" aria-hidden="true"><span ref={progress} /></span>
      </nav>

      <div id="nav-menu" className="nav-menu" hidden={!open}>
        <ul>
          {[...LINKS, { label: 'Contact', href: '#contact' }].map(({ label, href }, i) => (
            <li key={href} style={{ '--i': i } as CSSProperties}>
              <a href={href} onClick={() => setOpen(false)} aria-current={i === active ? 'true' : undefined}>
                <small>{pad(i + 1)}</small>{label}<ArrowUpRight size={20} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="nav-menu-foot"><i className="nav-dot" aria-hidden="true" />Open to freelance projects</p>
      </div>
    </header>
  );
}

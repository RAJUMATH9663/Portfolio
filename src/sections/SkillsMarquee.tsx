import { useEffect, useRef } from 'react';
import {
  siDjango, siDocker, siFirebase, siFlask, siGit, siGithub, siJavascript, siLaravel, siMongodb,
  siMysql, siNeo4j, siNginx, siPhp, siPostgresql, siPostman, siPython, siReact, siSqlite,
  siTailwindcss, siTypescript, siVercel, siWordpress, type SimpleIcon,
} from 'simple-icons';
import './SkillsMarquee.css';

const ROW_ONE: SimpleIcon[] = [
  siPython, siDjango, siPhp, siLaravel, siJavascript, siTypescript, siReact, siFlask, siWordpress, siTailwindcss,
];
const ROW_TWO: SimpleIcon[] = [
  siMongodb, siMysql, siPostgresql, siSqlite, siFirebase, siNeo4j, siDocker, siGit, siGithub, siNginx, siPostman, siVercel,
];
const label = (icon: SimpleIcon) => (icon.title === 'Tailwind CSS' ? 'Tailwind' : icon.title);

function Logo({ icon }: { icon: SimpleIcon }) {
  return (
    <svg className="marquee-logo" viewBox="0 0 24 24" aria-hidden="true" style={{ fill: `#${icon.hex}` }}>
      <path d={icon.path} />
    </svg>
  );
}

function Row({ icons, outline }: { icons: SimpleIcon[]; outline?: boolean }) {
  // Two identical halves: sliding by exactly one half loops without a seam.
  const half = (copy: number) => icons.map((icon) => (
    <li key={`${copy}-${icon.slug}`} className="marquee-item">
      <Logo icon={icon} />
      <span>{label(icon)}</span>
      <i className="marquee-sep" aria-hidden="true" />
    </li>
  ));
  return (
    <div className={`marquee-row${outline ? ' is-outline' : ''}`} aria-hidden="true">
      <ul className="marquee-track">{half(0)}{half(1)}</ul>
    </div>
  );
}

export default function SkillsMarquee() {
  const band = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = band.current;
    const hero = document.getElementById('home');
    if (!section || !hero) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let pending = 0, near = false, lastExit = '';

    // The hero holds still (sticky) while this band slides up over it, and
    // fades back like a page being turned.
    const paint = () => {
      pending = 0;
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const exit = (motion.matches ? Math.min(1, Math.max(0, (vh - top) / (vh * .7))) : 0).toFixed(3);
      if (exit !== lastExit) { lastExit = exit; hero.style.setProperty('--hero-exit', exit); }
    };
    // Scroll work only runs while the band is close to the screen.
    const request = () => { if (near && !pending) pending = requestAnimationFrame(paint); };
    let measureRaf = 0;
    const measure = () => {
      measureRaf = 0;
      const vh = window.innerHeight;
      const heroHeight = hero.offsetHeight;
      const top = section.getBoundingClientRect().top;
      const exit = (motion.matches ? Math.min(1, Math.max(0, (vh - top) / (vh * .7))) : 0).toFixed(3);
      hero.style.top = Math.min(0, vh - heroHeight) + 'px';
      if (exit !== lastExit) { lastExit = exit; hero.style.setProperty('--hero-exit', exit); }
    };
    const scheduleMeasure = () => { if (!measureRaf) measureRaf = requestAnimationFrame(measure); };

    // Only animate the rows while they are on screen.
    const watch = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-running', entry.isIntersecting);
    });
    watch.observe(section);
    const proximity = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) request();
    }, { rootMargin: '40% 0px 40% 0px' });
    proximity.observe(section);
    const sizes = new ResizeObserver(scheduleMeasure);
    sizes.observe(hero);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', scheduleMeasure);
    motion.addEventListener('change', scheduleMeasure);
    scheduleMeasure();
    return () => {
      cancelAnimationFrame(pending);
      cancelAnimationFrame(measureRaf);
      watch.disconnect();
      proximity.disconnect();
      sizes.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', scheduleMeasure);
      motion.removeEventListener('change', scheduleMeasure);
      hero.style.removeProperty('top');
      hero.style.removeProperty('--hero-exit');
    };
  }, []);

  return (
    <section ref={band} className="skills-marquee" aria-label="Tools I work with">
      <p className="sr-only">
        Tools I work with: {[...ROW_ONE, ...ROW_TWO].map(label).join(', ')}.
      </p>
      <Row icons={ROW_ONE} />
      <Row icons={ROW_TWO} outline />
    </section>
  );
}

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
    let pending = 0;

    // The hero holds still (sticky) while this band slides up over it, and
    // fades back like a page being turned.
    const paint = () => {
      pending = 0;
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const exit = motion.matches ? Math.min(1, Math.max(0, (vh - top) / (vh * .7))) : 0;
      hero.style.setProperty('--hero-exit', exit.toFixed(3));
    };
    const request = () => { if (!pending) pending = requestAnimationFrame(paint); };
    const measure = () => {
      hero.style.top = Math.min(0, window.innerHeight - hero.offsetHeight) + 'px';
      paint();
    };

    // Only animate the rows while they are on screen.
    const watch = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-running', entry.isIntersecting);
    });
    watch.observe(section);
    const sizes = new ResizeObserver(measure);
    sizes.observe(hero);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', measure);
    motion.addEventListener('change', measure);
    measure();
    return () => {
      cancelAnimationFrame(pending);
      watch.disconnect();
      sizes.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', measure);
      motion.removeEventListener('change', measure);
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

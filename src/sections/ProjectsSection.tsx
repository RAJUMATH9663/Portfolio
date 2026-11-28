import ScrollScene from '../components/ScrollScene';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Brain, BusFront, Home, ServerCog, type LucideIcon } from 'lucide-react';
import {
  siDart, siDjango, siDocker, siFastapi, siFirebase, siFlutter, siGithub, siGithubactions, siHtml5, siKubernetes,
  siMysql, siNeo4j, siPostgresql, siPython, siReact, siTerraform, siTypescript, type SimpleIcon,
} from 'simple-icons';
import './ProjectsSection.css';

interface Project {
  number: string; name: string; category: Category; icon: LucideIcon; tone: string; host: string;
  description: string; tags: string[]; url: string; linkLabel: string;
}
type Category = 'Full-stack' | 'AI / Backend' | 'Mobile';

const PROJECTS: Project[] = [
  {
    number: '01', name: 'DevOps Control Center', category: 'Full-stack', icon: ServerCog, tone: '#2496ED', host: 'github.com/RAJUMATH9663',
    description: 'I connected a React and TypeScript dashboard to FastAPI services for infrastructure and project management. Its operational views support deployment, monitoring, and routine automation. Docker, CI/CD, and infrastructure-as-code configurations make deployments repeatable.',
    tags: ['React', 'FastAPI', 'TypeScript', 'Python', 'PostgreSQL', 'Docker', 'GitHub Actions', 'Kubernetes', 'Terraform'],
    url: 'https://github.com/RAJUMATH9663/devops-control-center', linkLabel: 'View repository',
  },
  {
    number: '02', name: 'AI Data Intelligence Platform', category: 'AI / Backend', icon: Brain, tone: '#8B5CF6', host: 'github.com/RAJUMATH9663',
    description: 'Users query interconnected datasets in natural language. I modeled the data in Neo4j, orchestrated agents with LangGraph, and routed requests through OpenRouter. Ragas and Opik help me evaluate responses and troubleshoot agent behavior.',
    tags: ['LangGraph', 'Neo4j', 'OpenRouter', 'Ragas', 'Opik'],
    url: 'https://github.com/RAJUMATH9663/large-Scale-Project/tree/main/dataai-saas/dataai-saas', linkLabel: 'View repository',
  },
  {
    number: '03', name: 'Smart Home Services Management System', category: 'Full-stack', icon: Home, tone: '#10B981', host: 'home-plan-kzdu.vercel.app',
    description: 'Customers browse providers and request home services. I designed the relational models for categories, providers, bookings, and transactions, integrated payments, and built an administrator dashboard for requests, availability, and payment status.',
    tags: ['Django', 'MySQL', 'Python', 'HTML/CSS'],
    url: 'https://home-plan-kzdu.vercel.app/', linkLabel: 'Open live demo',
  },
  {
    number: '04', name: 'BUSIGO', category: 'Mobile', icon: BusFront, tone: '#F59E0B', host: 'github.com/RAJUMATH9663',
    description: 'A cross-platform bus route and schedule app built with Flutter and Dart. Riders can register, sign in, or browse as guests. Cloud Firestore stores bus records, locations, departure times, and fares for route searches.',
    tags: ['Flutter', 'Cloud Firestore', 'Dart', 'Firebase'],
    url: 'https://github.com/RAJUMATH9663/busigo', linkLabel: 'View repository',
  },
];
const LOGOS: Record<string, SimpleIcon> = {
  React: siReact, FastAPI: siFastapi, TypeScript: siTypescript, Python: siPython, PostgreSQL: siPostgresql, Docker: siDocker,
  'GitHub Actions': siGithubactions, Kubernetes: siKubernetes, Terraform: siTerraform, Neo4j: siNeo4j, Django: siDjango,
  MySQL: siMysql, 'HTML/CSS': siHtml5, Flutter: siFlutter, 'Cloud Firestore': siFirebase, Dart: siDart, Firebase: siFirebase,
};
const FILTER_TABS = ['All', 'Full-stack', 'AI / Backend', 'Mobile'] as const;
type Filter = (typeof FILTER_TABS)[number];
const DELIVERED = [
  { name: 'NXRA Digital', description: 'Digital agency website', url: 'https://nxra-digital.vercel.app/' },
  { name: 'Pallaki Residency', description: 'Hotel and hospitality website', url: 'https://pallaki-residency.vercel.app/' },
  { name: 'Chetana 2026', description: 'College memories site', url: 'https://chetana-2026-batch.vercel.app/' },
  { name: 'Farm Voice Report', description: 'Voice-based farm reporting tool', url: 'https://farm-voice-report.vercel.app/' },
  { name: 'Sachin Influence Media', description: 'Influencer tracking, audience insights, and performance reporting' },
];
const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

function Logo({ tag }: { tag: string }) {
  const icon = LOGOS[tag];
  return icon ? <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: `#${icon.hex}` }}><path d={icon.path} /></svg> : null;
}

/* The visual: an app window with the project's mark and its stack floating around it. */
function Showcase({ project }: { project: Project }) {
  const Icon = project.icon;
  const chips = project.tags.slice(0, 6);
  return (
    <div className="proj-visual" aria-hidden="true">
      <div className="proj-window">
        <div className="proj-bar"><i /><i /><i /><span>{project.host}</span></div>
        <div className="proj-screen">
          <span className="proj-bignum">{project.number}</span>
          <span className="proj-rings"><i /><i /><i /></span>
          <span className="proj-core"><Icon strokeWidth={1.3} /></span>
          {chips.map((tag, i) => (
            <span key={tag} className={`proj-chip chip-${i}`} style={{ '--depth': (i % 3) + 1 } as CSSProperties}>
              <Logo tag={tag} />{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const [filter, setFilter] = useState<Filter>('All');
  const [current, setCurrent] = useState(0);
  const projects = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const mode = useRef<'pin' | 'swipe'>('swipe');
  const travel = useRef(0);

  // Desktop: vertical scroll drives the cards sideways while the stage is pinned.
  // Phones and reduced motion: a native swipe carousel with snap points.
  useLayoutEffect(() => {
    const block = section.current, row = track.current;
    if (!block || !row) return;
    const query = window.matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
    let pending = 0;

    const paint = () => {
      pending = 0;
      const cards = Array.from(row.children) as HTMLElement[];
      let progress: number;
      if (mode.current === 'pin') {
        const rect = block.getBoundingClientRect();
        progress = travel.current > 0 ? clamp(-rect.top / travel.current) : 0;
        row.style.transform = `translate3d(${(-progress * travel.current).toFixed(1)}px, 0, 0)`;
      } else {
        const max = row.scrollWidth - row.clientWidth;
        progress = max > 0 ? clamp(row.scrollLeft / max) : 0;
      }
      // Cards ease toward full size as they reach the middle; parallax inside the visual.
      const mid = document.documentElement.clientWidth / 2;
      cards.forEach((card) => {
        const box = card.getBoundingClientRect();
        const d = clamp((box.left + box.width / 2 - mid) / box.width, -1.5, 1.5);
        card.style.setProperty('--d', d.toFixed(3));
        card.style.setProperty('--near', (1 - Math.min(1, Math.abs(d))).toFixed(3));
      });
      if (bar.current) bar.current.style.transform = `scaleX(${(cards.length > 1 ? progress : 1).toFixed(4)})`;
      const index = Math.round(progress * (cards.length - 1));
      setCurrent((prev) => (prev === index ? prev : index));
    };
    const request = () => { if (!pending) pending = requestAnimationFrame(paint); };
    const measure = () => {
      mode.current = query.matches ? 'pin' : 'swipe';
      block.dataset.mode = mode.current;
      if (mode.current === 'pin') {
        row.scrollLeft = 0;
        // Distance from the first card's centre to the last card's centre.
        const first = row.firstElementChild as HTMLElement | null;
        const last = row.lastElementChild as HTMLElement | null;
        travel.current = first && last ? Math.max(0, last.offsetLeft - first.offsetLeft) : 0;
        block.style.height = `calc(100svh + ${travel.current}px)`;
      } else {
        travel.current = 0;
        row.style.transform = '';
        block.style.height = '';
      }
      paint();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(row);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', measure);
    row.addEventListener('scroll', request, { passive: true });
    query.addEventListener('change', measure);
    measure();
    return () => {
      cancelAnimationFrame(pending);
      sizes.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', measure);
      row.removeEventListener('scroll', request);
      query.removeEventListener('change', measure);
    };
  }, [filter]);

  useEffect(() => {
    const block = section.current;
    if (!block) return;
    if (!window.IntersectionObserver) { block.setAttribute('data-visible', ''); return; }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { block.setAttribute('data-visible', ''); watch.disconnect(); }
    }, { threshold: .1 });
    watch.observe(block);
    return () => watch.disconnect();
  }, []);

  const goTo = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const block = section.current, row = track.current;
    if (!block || !row) return;
    const count = row.children.length;
    const target = clamp(index, 0, count - 1);
    if (mode.current === 'pin') {
      const top = block.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (count > 1 ? target / (count - 1) : 0) * travel.current, behavior });
    } else {
      const card = row.children[target] as HTMLElement;
      row.scrollTo({ left: card.offsetLeft - row.offsetLeft, behavior });
    }
  };
  const choose = (tab: Filter) => {
    setFilter(tab);
    setCurrent(0);
    // Return to the first card of the new set.
    requestAnimationFrame(() => goTo(0, 'auto'));
  };

  return (
    <>
      <section ref={section} id="projects" className="projx" aria-labelledby="projx-title">
        <div className="projx-stage">
          <div className="portfolio-frame projx-head">
            <div>
              <p className="portfolio-kicker">Featured work</p>
              <h2 id="projx-title">Selected <em>projects.</em></h2>
            </div>
            <div className="projx-controls">
              <div className="projx-filters" role="group" aria-label="Filter projects">
                {FILTER_TABS.map((tab) => (
                  <button key={tab} type="button" aria-pressed={filter === tab} onClick={() => choose(tab)}>{tab}</button>
                ))}
              </div>
              <a className="projx-github" href="https://github.com/RAJUMATH9663"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={siGithub.path} /></svg> GitHub profile <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>

          <div ref={track} className="projx-track" key={filter}>
            {projects.map((project, i) => (
              <article
                key={project.number}
                className="projx-card"
                style={{ '--tone': project.tone, '--i': i } as CSSProperties}
                aria-labelledby={`projx-name-${project.number}`}
                onFocus={() => goTo(i)}
              >
                <Showcase project={project} />
                <div className="projx-copy">
                  <p className="projx-meta"><span>{project.number}</span>{project.category}</p>
                  <h3 id={`projx-name-${project.number}`}>{project.name}</h3>
                  <p className="projx-desc">{project.description}</p>
                  <ul className="projx-tags" aria-label="Technology stack">
                    {project.tags.map((tag) => <li key={tag}><Logo tag={tag} />{tag}</li>)}
                  </ul>
                  <a className="projx-cta" href={project.url}>{project.linkLabel} <ArrowUpRight size={17} aria-hidden="true" /></a>
                </div>
              </article>
            ))}
          </div>

          <div className="portfolio-frame projx-hud">
            <span className="projx-count" aria-live="polite"><b>{pad(current + 1)}</b> / {pad(projects.length)}</span>
            <span className="projx-progress" aria-hidden="true"><span ref={bar} /></span>
            <span className="projx-nav">
              <button type="button" aria-label="Previous project" disabled={current === 0} onClick={() => goTo(current - 1)}><ArrowLeft size={18} /></button>
              <button type="button" aria-label="Next project" disabled={current >= projects.length - 1} onClick={() => goTo(current + 1)}><ArrowRight size={18} /></button>
            </span>
          </div>
        </div>
      </section>
      <ScrollScene id="delivered">
        <section className="portfolio-frame delivered-section">
          <div className="delivered">
            <h3>Freelance &amp; delivered work</h3>
            <ul>{DELIVERED.map(({ name, description, url }) => (
              <li key={name}>
                {url ? <a href={url}>{name} <ArrowUpRight aria-hidden="true" size={16} /></a> : <strong>{name}</strong>}
                <span>{description}</span>
              </li>
            ))}</ul>
          </div>
        </section>
      </ScrollScene>
    </>
  );
}

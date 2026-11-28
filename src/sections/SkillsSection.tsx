import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import {
  Brain, Boxes, Code, Database, DatabaseZap, FileLock, FlaskConical, Gauge, GitPullRequest, KeyRound, Layers,
  Network, RefreshCcw, ServerCog, ShieldCheck, Shuffle, TestTube, UserCheck, Webhook, Workflow, type LucideIcon,
} from 'lucide-react';
import {
  siBootstrap, siClaude, siCss3, siDjango, siDocker, siFirebase, siFlask, siGit, siGithub, siGooglegemini, siHtml5,
  siJavascript, siLaravel, siMongodb, siMysql, siNeo4j, siNginx, siOpenai, siPhp, siPostgresql, siPostman, siPython,
  siReact, siSqlite, siTailwindcss, siTypescript, siVercel, siWoocommerce, siWordpress, type SimpleIcon,
} from 'simple-icons';
import './SkillsSection.css';

// A skill shows its brand logo when it has one; generic practices get a line icon.
type Skill = [name: string, mark: SimpleIcon | LucideIcon];
interface Category { title: string; icon: LucideIcon; color: string; blurb: string; skills: Skill[]; note?: string }

const categories: Category[] = [
  { title: 'Programming & frontend', icon: Code, color: '#0071E3', blurb: 'The languages and frontend tools I build interfaces and features with.',
    skills: [['Python', siPython], ['PHP', siPhp], ['JavaScript', siJavascript], ['TypeScript', siTypescript], ['SQL', Database],
      ['HTML', siHtml5], ['CSS', siCss3], ['React', siReact], ['Tailwind CSS', siTailwindcss], ['Bootstrap', siBootstrap]] },
  { title: 'Backend & platforms', icon: Layers, color: '#11843F', blurb: 'Frameworks and platforms behind the booking systems and business software I ship.',
    skills: [['Django', siDjango], ['Flask', siFlask], ['Laravel', siLaravel], ['REST APIs', Webhook], ['CRUD', Boxes],
      ['Authentication', KeyRound], ['WordPress', siWordpress], ['WooCommerce', siWoocommerce]] },
  { title: 'Databases', icon: Database, color: '#47A248', blurb: 'Relational, document and graph stores I design schemas and queries for.',
    skills: [['MySQL', siMysql], ['PostgreSQL', siPostgresql], ['SQLite', siSqlite], ['MongoDB', siMongodb],
      ['Firebase / Firestore', siFirebase], ['Neo4j', siNeo4j]] },
  { title: 'DevOps & tools', icon: Workflow, color: '#2496ED', blurb: 'How code gets versioned, tested, containerised and deployed.',
    skills: [['Git', siGit], ['GitHub', siGithub], ['Docker', siDocker], ['CI/CD', RefreshCcw], ['Vercel', siVercel],
      ['Nginx', siNginx], ['Postman', siPostman]], note: 'Additional exposure to Kubernetes and Terraform.' },
  { title: 'AI-assisted engineering', icon: Brain, color: '#7B3FC4', blurb: 'AI tools I use while building, and the frameworks I use to evaluate AI output.',
    skills: [['OpenAI Codex', siOpenai], ['Claude', siClaude], ['Gemini', siGooglegemini], ['LangGraph', Network],
      ['OpenRouter', Shuffle], ['Ragas', FlaskConical], ['Opik', Gauge]] },
  { title: 'Quality & security', icon: ShieldCheck, color: '#D4341C', blurb: 'The checks that keep features correct and credentials safe before release.',
    skills: [['Code review', GitPullRequest], ['Functional testing', TestTube], ['User acceptance testing', UserCheck],
      ['SQL validation', DatabaseZap], ['.env safeguards', FileLock], ['Server safeguards', ServerCog], ['GitHub credential safeguards', KeyRound]] },
];
const total = categories.reduce((sum, c) => sum + c.skills.length, 0);
const pad = (n: number) => String(n).padStart(2, '0');
const isBrand = (mark: Skill[1]): mark is SimpleIcon => typeof mark === 'object' && 'path' in mark;

function Mark({ mark }: { mark: Skill[1] }) {
  if (isBrand(mark)) return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={mark.path} /></svg>;
  const Icon = mark;
  return <Icon size={22} strokeWidth={1.8} aria-hidden="true" />;
}

export default function SkillsSection() {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const category = categories[active];

  // Slide the highlight pill under the active tab, and keep that tab in view on small screens.
  useEffect(() => {
    const list = tabs.current;
    if (!list) return;
    let raf = 0;
    const place = () => {
      raf = 0;
      const tab = list.children[active + 1] as HTMLElement | undefined;
      if (!tab) return;
      const left = tab.offsetLeft;
      const top = tab.offsetTop;
      const width = tab.offsetWidth;
      const height = tab.offsetHeight;
      list.style.setProperty('--ix', `${left}px`);
      list.style.setProperty('--iy', `${top}px`);
      list.style.setProperty('--iw', `${width}px`);
      list.style.setProperty('--ih', `${height}px`);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
    schedule();
    const sizes = new ResizeObserver(schedule);
    sizes.observe(list);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
    };
  }, [active]);

  useEffect(() => {
    const block = section.current;
    if (!block) return;
    if (!window.IntersectionObserver) { block.setAttribute('data-visible', ''); return; }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { block.setAttribute('data-visible', ''); watch.disconnect(); }
    }, { threshold: .15 });
    watch.observe(block);
    return () => watch.disconnect();
  }, []);

  const choose = (index: number, focus = false) => {
    setActive(index);
    const tab = tabs.current?.children[index + 1] as HTMLElement | undefined;
    if (focus) tab?.focus();
    tab?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step) { event.preventDefault(); choose((active + step + categories.length) % categories.length, true); }
    if (event.key === 'Home') { event.preventDefault(); choose(0, true); }
    if (event.key === 'End') { event.preventDefault(); choose(categories.length - 1, true); }
  };
  const spotlight = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`);
  };

  return (
    <section ref={section} id="skills" className="stack" aria-labelledby="stack-title" style={{ '--tone': category.color } as CSSProperties}>
      <div className="portfolio-frame">
        <header className="stack-head">
          <div>
            <p className="portfolio-kicker">Toolkit</p>
            <h2 id="stack-title">Technical <em>skills.</em></h2>
          </div>
          <p className="stack-total"><strong>{total}</strong> skills across {categories.length} areas</p>
        </header>

        <div ref={tabs} className="stack-tabs" role="tablist" aria-label="Skill areas" onKeyDown={onKey}>
          <span className="stack-indicator" aria-hidden="true" />
          {categories.map(({ title, icon: Icon, skills }, index) => (
            <button
              key={title}
              id={`stack-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="stack-panel"
              tabIndex={index === active ? 0 : -1}
              onClick={() => choose(index)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{title}</span>
              <small>{skills.length}</small>
            </button>
          ))}
        </div>

        <div id="stack-panel" className="stack-panel" role="tabpanel" aria-labelledby={`stack-tab-${active}`} onPointerMove={spotlight}>
          <div key={category.title} className="stack-info">
            <p className="stack-step">{pad(active + 1)} <span>/ {pad(categories.length)}</span></p>
            <h3>{category.title}</h3>
            <p className="stack-blurb">{category.blurb}</p>
            {category.note && <p className="stack-note">{category.note}</p>}
            <div className="stack-meter" aria-hidden="true"><span style={{ width: `${((active + 1) / categories.length) * 100}%` }} /></div>
          </div>
          <ul key={`${category.title}-skills`} className="stack-grid">
            {category.skills.map(([name, mark], i) => (
              <li
                key={name}
                className={`stack-skill${isBrand(mark) ? '' : ' is-practice'}`}
                style={{ '--brand': isBrand(mark) ? `#${mark.hex}` : category.color, '--i': i } as CSSProperties}
              >
                <span className="stack-mark"><Mark mark={mark} /></span>
                <span className="stack-name">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

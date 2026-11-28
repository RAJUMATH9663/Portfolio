import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Briefcase, CheckCircle2, GraduationCap } from 'lucide-react';
import {
  siDjango, siFlask, siGithub, siJavascript, siLaravel, siMysql, siPhp, siPython, siWoocommerce, siWordpress, type SimpleIcon,
} from 'simple-icons';
import './ExperienceSection.css';

const jobs = [
  {
    role: 'Software Engineer, Full-Stack Development & QA', company: 'V G Parekh', start: [2026, 3], end: null,
    type: null, icon: Briefcase, tone: '#0071E3',
    highlights: [
      'Develop and maintain client-facing applications by connecting PHP and Laravel backend features with JavaScript interfaces and MySQL workflows.',
      'Build WordPress plugins and WooCommerce solutions, including a multi-day turf-booking system with pricing and conflict checks. Contribute CRUD and validation modules to land and rent management systems.',
      'Resolved over 100 reported interface and functional defects. Run manual tests and user acceptance checks, review AI-assisted code, and coordinate fixes through Git, GitHub, and deployment workflows.',
    ],
    skills: [['PHP', siPhp], ['Laravel', siLaravel], ['WordPress', siWordpress], ['WooCommerce', siWoocommerce], ['JavaScript', siJavascript], ['MySQL', siMysql]],
  },
  {
    role: 'Software Development Intern', company: 'Digital Dreams', start: [2026, 1], end: [2026, 2],
    type: 'Internship', icon: GraduationCap, tone: '#7B3FC4',
    highlights: [
      'Diagnosed performance bottlenecks in Django and Flask and helped improve response times by optimizing application code and SQL queries.',
      'Refined relational schemas to reduce redundant data and improve integrity across application workflows.',
      'Reviewed code and queries, documented development workflows, and maintained repositories on GitHub.',
    ],
    skills: [['Python', siPython], ['Django', siDjango], ['Flask', siFlask], ['MySQL', siMysql], ['GitHub', siGithub]],
  },
] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const label = ([y, m]: readonly [number, number]) => `${MONTHS[m - 1]} ${y}`;
// Inclusive month count, so Jan–Feb reads as 2 months and an ongoing role counts this month.
function duration(start: readonly [number, number], end: readonly [number, number] | null) {
  const now = new Date();
  const [ey, em] = end ?? [now.getFullYear(), now.getMonth() + 1];
  const months = Math.max(1, (ey - start[0]) * 12 + (em - start[1]) + 1);
  const years = Math.floor(months / 12), rest = months % 12;
  return [years && `${years} yr`, rest && `${rest} mo${rest > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}
// Put the one measurable result in bold.
const emphasise = (text: string): ReactNode => {
  const match = 'over 100 reported';
  const at = text.indexOf(match);
  return at < 0 ? text : <>{text.slice(0, at)}<strong>{match}</strong>{text.slice(at + match.length)}</>;
};
const Logo = ({ icon }: { icon: SimpleIcon }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: `#${icon.hex}` }}><path d={icon.path} /></svg>
);

export default function ExperienceSection() {
  const section = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);

  // The timeline fills as the reader moves down it; each stop lights up when reached.
  useEffect(() => {
    const block = section.current, list = line.current;
    if (!block || !list) return;
    const stops = Array.from(list.querySelectorAll<HTMLElement>('.xp-job'));
    let pending = 0, near = false, lastProgress = '';
    const paint = () => {
      pending = 0;
      // Measure everything first, then write, so the frame lays out only once.
      const box = list.getBoundingClientRect();
      const reach = window.innerHeight * .62;
      const reached = stops.map((stop) => stop.getBoundingClientRect().top < reach);
      const progress = Math.min(1, Math.max(0, (reach - box.top) / box.height)).toFixed(4);
      if (progress !== lastProgress) { lastProgress = progress; list.style.setProperty('--xp-progress', progress); }
      stops.forEach((stop, i) => { if (stop.hasAttribute('data-reached') !== reached[i]) stop.toggleAttribute('data-reached', reached[i]); });
    };
    // Scroll work only runs while the timeline is close to the screen.
    const request = () => { if (near && !pending) pending = requestAnimationFrame(paint); };
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) block.setAttribute('data-visible', '');
    }, { threshold: .1 });
    watch.observe(block);
    const proximity = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; paint(); }, { rootMargin: '30% 0px' });
    proximity.observe(block);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    paint();
    return () => {
      cancelAnimationFrame(pending);
      watch.disconnect();
      proximity.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  return (
    <section ref={section} id="experience" className="xp" aria-labelledby="xp-title">
      <div className="portfolio-frame">
        <header className="xp-head">
          <div>
            <p className="portfolio-kicker">Career</p>
            <h2 id="xp-title">Work <em>experience.</em></h2>
          </div>
          <p className="xp-summary"><strong>{jobs.length}</strong> roles since {label(jobs[jobs.length - 1].start)}</p>
        </header>

        <div ref={line} className="xp-timeline">
          <span className="xp-rail" aria-hidden="true"><span /></span>
          <ol className="xp-jobs">
          {jobs.map((job, i) => {
            const Icon = job.icon;
            return (
              <li key={job.company} className="xp-job" style={{ '--tone': job.tone, '--i': i } as CSSProperties}>
                <span className="xp-node" aria-hidden="true"><Icon size={16} /></span>
                <div className="xp-meta">
                  <p className="xp-period">{label(job.start)} – {job.end ? label(job.end) : 'Present'}</p>
                  <p className="xp-company">{job.company}</p>
                  <p className="xp-tags">
                    {job.type && <span>{job.type}</span>}
                    <span>{duration(job.start, job.end)}</span>
                    {!job.end && <span className="xp-current"><i aria-hidden="true" />Current</span>}
                  </p>
                </div>
                <article className="xp-card">
                  <h3>{job.role}</h3>
                  <ul className="xp-points">
                    {job.highlights.map((point) => (
                      <li key={point}><CheckCircle2 size={18} aria-hidden="true" /><span>{emphasise(point)}</span></li>
                    ))}
                  </ul>
                  <ul className="xp-skills" aria-label="Skills used">
                    {job.skills.map(([name, icon]) => <li key={name}><Logo icon={icon} />{name}</li>)}
                  </ul>
                </article>
              </li>
            );
          })}
          </ol>
        </div>
      </div>
    </section>
  );
}

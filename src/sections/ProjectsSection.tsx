import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Brain, Home, BusFront, ServerCog } from 'lucide-react';

const PROJECTS = [
  {
    number: '01', name: 'DevOps Control Center', category: 'Full-stack', icon: ServerCog,
    description: 'I connected a React and TypeScript dashboard to FastAPI services for infrastructure and project management. Its operational views support deployment, monitoring, and routine automation. Docker, CI/CD, and infrastructure-as-code configurations make deployments repeatable.',
    tags: ['React', 'FastAPI', 'TypeScript', 'Python', 'PostgreSQL', 'Docker', 'GitHub Actions', 'Kubernetes', 'Terraform'],
    url: 'https://github.com/RAJUMATH9663/devops-control-center', linkLabel: 'View repository',
  },
  {
    number: '02', name: 'AI Data Intelligence Platform', category: 'AI / Backend', icon: Brain,
    description: 'Users query interconnected datasets in natural language. I modeled the data in Neo4j, orchestrated agents with LangGraph, and routed requests through OpenRouter. Ragas and Opik help me evaluate responses and troubleshoot agent behavior.',
    tags: ['LangGraph', 'Neo4j', 'OpenRouter', 'Ragas', 'Opik'],
    url: 'https://github.com/RAJUMATH9663/large-Scale-Project/tree/main/dataai-saas/dataai-saas', linkLabel: 'View repository',
  },
  {
    number: '03', name: 'Smart Home Services Management System', category: 'Full-stack', icon: Home,
    description: 'Customers browse providers and request home services. I designed the relational models for categories, providers, bookings, and transactions, integrated payments, and built an administrator dashboard for requests, availability, and payment status.',
    tags: ['Django', 'MySQL', 'Python', 'HTML/CSS'],
    url: 'https://home-plan-kzdu.vercel.app/', linkLabel: 'Open live demo',
  },
  {
    number: '04', name: 'BUSIGO', category: 'Mobile', icon: BusFront,
    description: 'A cross-platform bus route and schedule app built with Flutter and Dart. Riders can register, sign in, or browse as guests. Cloud Firestore stores bus records, locations, departure times, and fares for route searches.',
    tags: ['Flutter', 'Cloud Firestore', 'Dart', 'Firebase'],
    url: 'https://github.com/RAJUMATH9663/busigo', linkLabel: 'View repository',
  },
];

const FILTER_TABS = ['All', 'Full-stack', 'AI / Backend', 'Mobile'] as const;
const DELIVERED = [
  { name: 'NXRA Digital', description: 'Digital agency website', url: 'https://nxra-digital.vercel.app/' },
  { name: 'Pallaki Residency', description: 'Hotel and hospitality website', url: 'https://pallaki-residency.vercel.app/' },
  { name: 'Chetana 2026', description: 'College memories site', url: 'https://chetana-2026-batch.vercel.app/' },
  { name: 'Farm Voice Report', description: 'Voice-based farm reporting tool', url: 'https://farm-voice-report.vercel.app/' },
  { name: 'Sachin Influence Media', description: 'Influencer tracking, audience insights, and performance reporting' },
];

export default function ProjectsSection() {
  const [filter, setFilter] = useState<(typeof FILTER_TABS)[number]>('All');
  const [current, setCurrent] = useState(0);
  const projects = filter === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === filter);
  const project = projects[current];
  const Icon = project.icon;

  return (
    <section id="projects" className="portfolio-work">
      <div className="portfolio-frame">
        <div className="work-heading">
          <div>
            <p className="portfolio-kicker">Featured work</p>
            <h2>Selected <em>projects.</em></h2>
          </div>
          <a className="portfolio-button" href="https://github.com/RAJUMATH9663">GitHub profile <ArrowUpRight size={17} /></a>
        </div>
        <div className="work-controls">
          <div className="work-filters" role="group" aria-label="Filter projects">
            {FILTER_TABS.map((tab) => (
              <button key={tab} type="button" aria-pressed={filter === tab} onClick={() => {
                setFilter(tab);
                setCurrent(0);
              }}>{tab}</button>
            ))}
          </div>
          <div className="work-pagination" role="group" aria-label="Browse projects">
            <button type="button" aria-label="Previous project" disabled={current === 0} onClick={() => setCurrent(current - 1)}><ArrowLeft size={19} /></button>
            <span aria-live="polite">{current + 1} / {projects.length}</span>
            <button type="button" aria-label="Next project" disabled={current === projects.length - 1} onClick={() => setCurrent(current + 1)}><ArrowRight size={19} /></button>
          </div>
        </div>
        <article key={project.number} className="work-card">
          <div className={`work-art work-art-${project.number}`} aria-hidden="true">
            <div className="project-orbit"><i /><i /></div>
            <div className="project-core"><Icon strokeWidth={1.2} /></div>
            <span className="project-node node-start">{project.tags[0]}</span>
            <span className="project-node node-end">{project.tags[1]}</span>
          </div>
          <div className="work-copy">
            <p className="portfolio-kicker">{project.category}</p>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <ul className="work-tags" aria-label="Technology stack">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <a className="portfolio-button primary" href={project.url}>{project.linkLabel} <ArrowUpRight size={17} /></a>
          </div>
        </article>
        <div className="delivered">
          <h3>Freelance &amp; delivered work</h3>
          <ul>{DELIVERED.map(({ name, description, url }) => (
            <li key={name}>
              {url ? <a href={url}>{name} <ArrowUpRight aria-hidden="true" size={16} /></a> : <strong>{name}</strong>}
              <span>{description}</span>
            </li>
          ))}</ul>
        </div>
      </div>
    </section>
  );
}

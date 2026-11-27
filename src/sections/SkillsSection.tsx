import { useState } from 'react';
import { Code, Layers, Database, Workflow, Brain, ShieldCheck } from 'lucide-react';

const categories = [
  { title: 'Programming & frontend', icon: Code, skills: ['Python', 'PHP', 'JavaScript', 'TypeScript', 'SQL', 'HTML', 'CSS', 'React', 'Tailwind CSS', 'Bootstrap'] },
  { title: 'Backend & platforms', icon: Layers, skills: ['Django', 'Flask', 'Laravel', 'REST APIs', 'CRUD', 'Authentication', 'WordPress', 'WooCommerce'] },
  { title: 'Databases', icon: Database, skills: ['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB', 'Firebase / Firestore', 'Neo4j'] },
  { title: 'DevOps & tools', icon: Workflow, skills: ['Git', 'GitHub', 'Docker', 'CI/CD', 'Vercel', 'Nginx', 'Postman'], note: 'Additional exposure to Kubernetes and Terraform.' },
  { title: 'AI-assisted engineering', icon: Brain, skills: ['OpenAI Codex', 'Claude', 'Gemini', 'LangGraph', 'OpenRouter', 'Ragas', 'Opik'] },
  { title: 'Quality & security', icon: ShieldCheck, skills: ['Code review', 'Functional testing', 'User acceptance testing', 'SQL validation', '.env safeguards', 'Server safeguards', 'GitHub credential safeguards'] },
];

export default function SkillsSection() {
  const [active, setActive] = useState(0);
  const category = categories[active];
  return (
    <section id="skills" className="toolkit">
      <div className="portfolio-frame">
        <h2>Technical <em>skills.</em></h2>
        <div className="toolkit-panel">
          <div className="skill-select" role="group" aria-label="Skill category">
            {categories.map(({ title, icon: Icon }, index) => (
              <button key={title} type="button" aria-pressed={index === active}
                aria-controls="skill-list" onClick={() => setActive(index)}>
                <Icon size={18} aria-hidden="true" />{title}
              </button>
            ))}
          </div>
          <div className="skill-group" id="skill-list" aria-live="polite">
            <div key={category.title} className="skill-content">
              <h3>{category.title}</h3>
              <ul className="skill-tags">{category.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
              {category.note && <p>{category.note}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

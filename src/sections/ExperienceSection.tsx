import ScrollScene from '../components/ScrollScene';
const jobs = [
  {
    role: 'Software Engineer, Full-Stack Development & QA', company: 'V G Parekh', period: 'Mar 2026 – Present',
    highlights: [
      'Develop and maintain client-facing applications by connecting PHP and Laravel backend features with JavaScript interfaces and MySQL workflows.',
      'Build WordPress plugins and WooCommerce solutions, including a multi-day turf-booking system with pricing and conflict checks. Contribute CRUD and validation modules to land and rent management systems.',
      'Resolved over 100 reported interface and functional defects. Run manual tests and user acceptance checks, review AI-assisted code, and coordinate fixes through Git, GitHub, and deployment workflows.',
    ],
    skills: ['PHP', 'Laravel', 'WordPress', 'WooCommerce', 'JavaScript', 'MySQL'],
  },
  {
    role: 'Software Development Intern', company: 'Digital Dreams', period: 'Jan 2026 – Feb 2026',
    highlights: [
      'Diagnosed performance bottlenecks in Django and Flask and helped improve response times by optimizing application code and SQL queries.',
      'Refined relational schemas to reduce redundant data and improve integrity across application workflows.',
      'Reviewed code and queries, documented development workflows, and maintained repositories on GitHub.',
    ],
    skills: ['Python', 'Django', 'Flask', 'MySQL', 'GitHub'],
  },
];

export default function ExperienceSection() {
  return (
    <ScrollScene id="experience">
      <section className="portfolio-frame experience-section">
        <h2>Work <em>experience.</em></h2>
        <div className="experience-list">{jobs.map((job) => (
          <article key={job.company} className="experience-card">
            <div className="job-meta"><p className="portfolio-kicker">{job.company}</p><p>{job.period}</p></div>
            <div><h3>{job.role}</h3>
              <ul className="job-highlights">{job.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
              <ul className="work-tags" aria-label="Skills used">{job.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
            </div>
          </article>
        ))}</div>
      </section>
    </ScrollScene>
  );
}

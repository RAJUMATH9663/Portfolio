const education = [
  ['2026', 'Bachelor of Computer Applications', 'Chetana BCA & BBA College, RCUB University', 'CGPA 8.67/10'],
  ['2023', 'PUC in Science', 'Karnataka Board', '82%'],
  ['2021', 'SSLC', 'Karnataka Board', '83%'],
];

const certifications = [
  ['Introduction to Generative AI', 'Google Cloud'],
  ['Data Science & Analytics', 'HP LIFE'],
  ['Data Visualization', 'Tata / Forage'],
  ['UX/UI Design', 'Innoovatum'],
];

export default function AboutSection() {
  return (
    <section id="about" className="portfolio-frame portfolio-about">
      <div className="about-grid" id="overview">
        <div><p className="portfolio-kicker">About me</p><h2>Development<br />&amp; <em>quality.</em></h2></div>
        <div className="about-copy">
          <p>I’m a BCA graduate working on client-facing web applications at V G Parekh. My work spans database design, booking rules, WordPress plugins, and the tests that check how a feature behaves in use.</p>
          <p>I use Codex, Claude, and Gemini during implementation. I review, modify, debug, and test the code they generate before it goes into a project.</p>
          <p><strong>Languages</strong> · English, Kannada, Hindi</p>
        </div>
      </div>
      <dl className="portfolio-stats">
        <div><dt>Reported defects resolved</dt><dd>100+</dd></div>
        <div><dt>Research papers authored</dt><dd>2</dd></div>
        <div><dt>BCA CGPA out of 10</dt><dd>8.67</dd></div>
      </dl>
      <div className="journey" id="education">
        <div className="journey-heading"><h3>Education.</h3></div>
        <ol>{education.map(([year, degree, school, result]) => (
          <li key={year}><span className="portfolio-kicker">{year}</span><h4>{degree}</h4><p>{school} · {result}</p></li>
        ))}</ol>
      </div>
      <div className="credentials"><h3>Certifications</h3>
        <dl className="credential-list">{certifications.map(([name, issuer]) => (
          <div key={name}><dt>{name}</dt><dd>{issuer}</dd></div>
        ))}</dl>
      </div>
    </section>
  );
}

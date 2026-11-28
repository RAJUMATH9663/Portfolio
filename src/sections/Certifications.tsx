import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { Award } from 'lucide-react';
import { siGooglecloud, siHp, siTata, type SimpleIcon } from 'simple-icons';
import './Certifications.css';

interface Certification { name: string; issuer: string; topic: string; color: string; icon?: SimpleIcon; monogram?: string }

const certifications: Certification[] = [
  { name: 'Introduction to Generative AI', issuer: 'Google Cloud', topic: 'Generative AI', color: '#4285F4', icon: siGooglecloud },
  { name: 'Data Science & Analytics', issuer: 'HP LIFE', topic: 'Data science', color: '#0096D6', icon: siHp },
  { name: 'Data Visualization', issuer: 'Tata / Forage', topic: 'Data visualization', color: '#486AAE', icon: siTata },
  { name: 'UX/UI Design', issuer: 'Innoovatum', topic: 'UX/UI design', color: '#7B3FC4', monogram: 'In' },
];
const pad = (n: number) => String(n).padStart(2, '0');

// Tilt toward the pointer and move the spotlight with it; relaxes on leave.
function track(event: PointerEvent<HTMLLIElement>) {
  if (event.pointerType !== 'mouse') return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
  card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  card.style.setProperty('--ry', `${((x - .5) * 14).toFixed(2)}deg`);
  card.style.setProperty('--rx', `${((.5 - y) * 12).toFixed(2)}deg`);
}
function release(event: PointerEvent<HTMLLIElement>) {
  const card = event.currentTarget;
  card.style.setProperty('--rx', '0deg');
  card.style.setProperty('--ry', '0deg');
}

export default function Certifications() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const block = section.current;
    if (!block) return;
    if (!window.IntersectionObserver) { block.setAttribute('data-visible', ''); return; }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { block.setAttribute('data-visible', ''); watch.disconnect(); }
    }, { threshold: .2 });
    watch.observe(block);
    return () => watch.disconnect();
  }, []);

  return (
    <section ref={section} id="certifications" className="certs" aria-labelledby="certs-title">
      <div className="portfolio-frame">
        <header className="certs-head">
          <div>
            <p className="portfolio-kicker">Credentials</p>
            <h2 id="certs-title">Certifications<em>.</em></h2>
          </div>
          <p className="certs-count" aria-hidden="true">{pad(certifications.length)}</p>
          <p className="certs-lede">Courses in generative AI, data and design that sit alongside my development work.</p>
        </header>

        <ol className="certs-grid">
          {certifications.map(({ name, issuer, topic, color, icon, monogram }, i) => (
            <li
              key={name}
              className="cert-card"
              style={{ '--brand': color, '--i': i } as CSSProperties}
              onPointerMove={track}
              onPointerLeave={release}
            >
              <div className="cert-inner">
                <div className="cert-top">
                  <span className="cert-logo" aria-hidden="true">
                    {icon
                      ? <svg viewBox="0 0 24 24"><path d={icon.path} /></svg>
                      : <b>{monogram}</b>}
                  </span>
                  <span className="cert-index" aria-hidden="true">{pad(i + 1)}</span>
                </div>
                <h3>{name}</h3>
                <p className="cert-issuer"><Award size={15} aria-hidden="true" />{issuer}</p>
                <span className="cert-topic">{topic}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

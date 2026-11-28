import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUp, ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { siGithub, siLinkedin } from 'simple-icons';
import ContactForm from './ContactForm';
import './ContactSection.css';

const EMAIL = 'rajumthpt@gmail.com';
const PHONE = '+91 96633 19527';
const SOCIAL = [
  { name: 'GitHub', handle: '@RAJUMATH9663', url: 'https://github.com/RAJUMATH9663', icon: siGithub, tone: '#f5f5f7' },
  { name: 'LinkedIn', handle: 'Rajashekhar Matapati', url: 'https://www.linkedin.com/in/rajashekhar-matapati-4b5909244', icon: siLinkedin, tone: '#0A66C2' },
];
const istTime = () => new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date());

export default function ContactSection() {
  const section = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState(istTime);
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    const counted = sessionStorage.getItem('portfolio_visited') === '1';
    fetch('/api/visits', { method: counted ? 'GET' : 'POST' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.visits === 'number') {
          setVisits(data.visits);
          if (!counted) sessionStorage.setItem('portfolio_visited', '1');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const block = section.current;
    if (!block) return;
    let timer = 0;
    // Only tick the clock while the section is on screen.
    const watch = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) {
        block.setAttribute('data-visible', '');
        setTime(istTime());
        timer = window.setInterval(() => setTime(istTime()), 30_000);
      }
    }, { threshold: .15 });
    watch.observe(block);
    return () => { watch.disconnect(); window.clearInterval(timer); };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { window.location.href = `mailto:${EMAIL}`; }
  };

  // Magnetic pull: the button leans toward the pointer while it is nearby.
  const pull = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const zone = event.currentTarget;
    const box = zone.getBoundingClientRect();
    zone.style.setProperty('--mx', `${((event.clientX - box.left - box.width / 2) * .12).toFixed(1)}px`);
    zone.style.setProperty('--my', `${((event.clientY - box.top - box.height / 2) * .3).toFixed(1)}px`);
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--mx', '0px');
    event.currentTarget.style.setProperty('--my', '0px');
  };

  return (
    <section ref={section} id="contact" className="cta" aria-labelledby="cta-title">
      <div className="cta-glow" aria-hidden="true" />
      <div className="portfolio-frame cta-inner">
        <p className="cta-status"><i aria-hidden="true" />Open to freelance projects</p>
        <h2 id="cta-title" className="cta-title">
          <span>Let’s build</span>
          <span>something <em>together.</em></span>
        </h2>
        <p className="cta-lede">Have a project, a role or a question? Send me a message and I’ll get back to you.</p>

        <div className="cta-actions">
          <div className="cta-magnet" onPointerMove={pull} onPointerLeave={release}>
            <a className="cta-email" href={`mailto:${EMAIL}`}>
              <Mail size={20} aria-hidden="true" />
              <span>{EMAIL}</span>
              <span className="cta-email-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
            </a>
          </div>
          <button type="button" className="cta-copy" onClick={copy} aria-live="polite">
            {copied ? <><Check size={17} aria-hidden="true" />Copied</> : <><Copy size={17} aria-hidden="true" />Copy email</>}
          </button>
        </div>

        <ContactForm />

        <div className="cta-grid">
          <a className="cta-tile" href="tel:+919663319527">
            <Phone size={20} aria-hidden="true" />
            <span className="cta-tile-label">Phone</span>
            <span className="cta-tile-value">{PHONE}</span>
          </a>
          <div className="cta-tile">
            <MapPin size={20} aria-hidden="true" />
            <span className="cta-tile-label">Based in</span>
            <span className="cta-tile-value">Basavan Bagewadi, Karnataka</span>
          </div>
          <div className="cta-tile">
            <Clock size={20} aria-hidden="true" />
            <span className="cta-tile-label">Local time (IST)</span>
            <span className="cta-tile-value"><time>{time}</time></span>
          </div>
          {SOCIAL.map(({ name, handle, url, icon, tone }) => (
            <a key={name} className="cta-tile cta-social" href={url} target="_blank" rel="noreferrer" style={{ '--tone': tone } as CSSProperties}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
              <span className="cta-tile-label">{name}</span>
              <span className="cta-tile-value">{handle}</span>
              <ArrowUpRight className="cta-tile-arrow" size={18} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      </div>

      <footer className="cta-footer">
        <div className="portfolio-frame">
          <span className="cta-mark" aria-hidden="true">RAJASHEKHAR</span>
          <div className="cta-footer-row">
            <span>© {new Date().getFullYear()} Rajashekhar I Matapati</span>
            {visits !== null && <span>{visits.toLocaleString()} visits</span>}
            <a href="#home">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>
    </section>
  );
}

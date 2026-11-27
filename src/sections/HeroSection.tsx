import { useRef, type CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import HeroRibbon from '../components/HeroRibbon';

export default function HeroSection() {
  const scene = useRef<HTMLElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const ribbonSlot = useRef<HTMLDivElement>(null);

  return (
    <section ref={scene} id="home" className="portfolio-intro" aria-labelledby="intro-name">
      <HeroRibbon scene={scene} layout={layout} slot={ribbonSlot} />
      <div ref={layout} className="portfolio-frame intro-layout">
        <div ref={ribbonSlot} className="ribbon-slot" aria-hidden="true" />
        <div className="intro-title">
          <p className="portfolio-kicker">Software developer</p>
          <h1 id="intro-name" className="intro-name" aria-label="Rajashekhar I Matapati">
            <span className="name-line" aria-hidden="true">
              {Array.from('Rajashekhar').map((letter, index) => (
                <span key={index} className="name-letter" style={{ '--letter': index } as CSSProperties}>{letter}</span>
              ))}
            </span>
            <span className="name-line" aria-hidden="true">I Matapati<span className="name-period">.</span></span>
          </h1>
          <p className="intro-specialty">Full-stack &amp; backend development</p>
          <p className="overview-copy">I build booking systems and business software in Python, PHP, and JavaScript. I also research cloud energy use and the reliability of AI-generated answers.</p>
          <div className="portfolio-actions">
            <a className="portfolio-button primary" href="#projects">Explore projects <ArrowUpRight size={17} /></a>
            <a className="portfolio-button" href="/rajashekhar-matapati-resume.pdf" download>Download résumé <ArrowDown size={17} /></a>
          </div>
        </div>
        <div className="intro-meta"><span>Basavan Bagewadi, Karnataka</span><a className="intro-enter" href="#about">About me <ArrowDown size={18} /></a></div>
      </div>
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, Briefcase, Rocket } from 'lucide-react';
import '@fontsource/instrument-serif/400-italic.css';
import './HeroSection.css';

export default function HeroSection() {
  const scene = useRef<HTMLElement>(null);

  // The hero waits beneath the name intro, so its entrance plays when the
  // tunnel opens onto it rather than on page load.
  useEffect(() => {
    const section = scene.current;
    if (!section) return;
    if (!window.IntersectionObserver) { section.setAttribute('data-entered', ''); return; }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        section.setAttribute('data-entered', '');
        watch.disconnect();
      }
    }, { rootMargin: '0px 0px -55% 0px' });
    watch.observe(section);
    return () => watch.disconnect();
  }, []);

  return (
    <section ref={scene} id="home" className="portfolio-intro hero" aria-labelledby="hero-title">
      <div className="hero-decor" aria-hidden="true">
        <span className="hero-glow hero-glow-left" />
        <span className="hero-glow hero-glow-right" />
        <span className="hero-arc" />
        <i className="hero-plus" style={{ left: '11%', top: '22%' }} />
        <i className="hero-plus" style={{ right: '9%', bottom: '9%' }} />
        <i className="hero-dot accent" style={{ left: '8%', top: '35%' }} />
        <i className="hero-dot" style={{ right: '9.8%', top: '29%' }} />
        <i className="hero-dot accent" style={{ right: '5.8%', top: '77%' }} />
        <i className="hero-dot" style={{ left: '14%', top: '82%' }} />
      </div>

      <div className="hero-copy">
        <p className="hero-badge"><span className="hero-badge-dot" aria-hidden="true" />Freelancer &middot; open to projects</p>
        <p className="hero-kicker">Software developer &middot; Full-stack &amp; backend</p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-line">Software that feels <em>effortless.</em></span>
          <span className="hero-line">Code built to <em className="accent">last.</em></span>
        </h1>
        <p className="hero-lede">
          I&rsquo;m Rajashekhar I Matapati. I build booking systems and business software in
          Python, PHP, and JavaScript, and research cloud efficiency and AI reliability.
        </p>
        <div className="hero-actions">
          <a className="hero-button primary" href="#projects">
            View my projects <span className="hero-button-icon"><ArrowRight size={15} /></span>
          </a>
          <a className="hero-button" href="/rajashekhar-matapati-resume.pdf" download>
            <ArrowDown size={15} /> Download résumé
          </a>
        </div>
      </div>

      <div className="hero-stage">
        <div className="hero-portrait">
          <span className="hero-ring" aria-hidden="true" />
          <div className="hero-disc">
            <img
              src="/images/hero/rajashekhar-cutout.webp"
              srcSet="/images/hero/rajashekhar-cutout-480.webp 480w, /images/hero/rajashekhar-cutout-640.webp 640w, /images/hero/rajashekhar-cutout.webp 900w"
              sizes="(max-width: 680px) 280px, (max-width: 900px) 360px, 440px"
              alt="Portrait of Rajashekhar I Matapati"
              width={900}
              height={1134}
              decoding="async"
              {...{ fetchpriority: 'high' }}
            />
          </div>
        </div>
        <div className="hero-card hero-card-left">
          <Rocket size={18} className="hero-card-icon" aria-hidden="true" />
          <strong>25<span>+</span></strong>
          <span className="hero-card-label">Projects completed</span>
        </div>
        <div className="hero-card hero-card-right">
          <Briefcase size={18} className="hero-card-icon violet" aria-hidden="true" />
          <strong>1</strong>
          <span className="hero-card-label">Year of experience</span>
        </div>
      </div>
    </section>
  );
}

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import NameIntro from './components/NameIntro';
import Navbar from './components/Navbar';
import HeroSection from './sections/HeroSection';

// The logo marquee sits five screens down behind the intro, so it loads with the rest.
const loadMarquee = () => import('./sections/SkillsMarquee');
const loadAbout = () => import('./sections/AboutSection');
const loadEducation = () => import('./sections/EducationJourney');
const loadCertifications = () => import('./sections/Certifications');
const loadSkills = () => import('./sections/SkillsSection');
const loadProjects = () => import('./sections/ProjectsSection');
const loadDelivered = () => import('./sections/DeliveredWork');
const loadResearch = () => import('./sections/ResearchSection');
const loadExperience = () => import('./sections/ExperienceSection');
const loadContact = () => import('./sections/ContactSection');

const SkillsMarquee = lazy(loadMarquee);
const AboutSection = lazy(loadAbout);
const EducationJourney = lazy(loadEducation);
const Certifications = lazy(loadCertifications);
const SkillsSection = lazy(loadSkills);
const ProjectsSection = lazy(loadProjects);
const DeliveredWork = lazy(loadDelivered);
const ResearchSection = lazy(loadResearch);
const ExperienceSection = lazy(loadExperience);
const ContactSection = lazy(loadContact);

const preloadBelowFold = () =>
  Promise.all([
    loadMarquee(),
    loadAbout(),
    loadEducation(),
    loadCertifications(),
    loadSkills(),
    loadProjects(),
    loadDelivered(),
    loadResearch(),
    loadExperience(),
    loadContact(),
  ]);

export default function App() {
  const [showRest, setShowRest] = useState(() => Boolean(window.location.hash && window.location.hash !== '#home'));
  const [pendingHash, setPendingHash] = useState<string | null>(() =>
    window.location.hash && window.location.hash !== '#home' ? window.location.hash.slice(1) : null
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activate = () => {
      preloadBelowFold();
      setShowRest(true);
    };

    const onScroll = () => {
      if (window.scrollY > 80) activate();
    };

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      if (!id || id === 'home' || document.getElementById(id)) return;
      event.preventDefault();
      activate();
      setPendingHash(id);
    };

    const onHashChange = () => {
      const id = window.location.hash.slice(1);
      if (id && id !== 'home' && !document.getElementById(id)) {
        activate();
        setPendingHash(id);
      }
    };

    const sentinel = sentinelRef.current;
    const observer = sentinel && 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            activate();
            observer?.disconnect();
          }
        }, { rootMargin: '1200px 0px' })
      : null;

    if (sentinel && observer) observer.observe(sentinel);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!showRest || !pendingHash) return;
    let attempts = 0;
    let timer = 0;
    const tryScroll = () => {
      const el = document.getElementById(pendingHash);
      if (el) {
        el.scrollIntoView();
        if (window.location.hash !== `#${pendingHash}`) {
          history.replaceState(null, '', `#${pendingHash}`);
        }
        setPendingHash(null);
        return;
      }
      if (attempts++ < 40) timer = window.setTimeout(tryScroll, 50);
    };
    tryScroll();
    return () => window.clearTimeout(timer);
  }, [showRest, pendingHash]);

  return (
    <div className="portfolio">
      <Navbar />
      <main>
        <NameIntro />
        <div className="hero-group">
          <HeroSection />
          {showRest && <Suspense fallback={null}><SkillsMarquee /></Suspense>}
        </div>
        <div ref={sentinelRef} aria-hidden="true" />
        {showRest && (
          <Suspense fallback={null}>
            <AboutSection /><EducationJourney /><Certifications /><SkillsSection /><ProjectsSection />
            <DeliveredWork /><ResearchSection /><ExperienceSection /><ContactSection />
          </Suspense>
        )}
      </main>
    </div>
  );
}

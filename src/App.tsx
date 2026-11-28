import ScrollScene from './components/ScrollScene';
import NameIntro from './components/NameIntro';
import { ArrowUpRight } from 'lucide-react';
import HeroSection from './sections/HeroSection';
import SkillsMarquee from './sections/SkillsMarquee';
import AboutSection from './sections/AboutSection';
import EducationJourney from './sections/EducationJourney';
import Certifications from './sections/Certifications';
import SkillsSection from './sections/SkillsSection';
import ProjectsSection from './sections/ProjectsSection';
import ResearchSection from './sections/ResearchSection';
import ExperienceSection from './sections/ExperienceSection';
import FooterSection from './sections/FooterSection';

export default function App() {
  return (
    <div className="portfolio">
      <header className="portfolio-header">
        <nav className="portfolio-frame nav-inner" aria-label="Main navigation">
          <a className="portfolio-brand" href="#home" aria-label="Rajashekhar I Matapati, home">RM<span>.</span></a>
          <div className="portfolio-links">
            <a href="#about">About</a><a href="#skills">Skills</a><a href="#projects">Projects</a>
            <a href="#research">Research</a><a href="#experience">Experience</a>
          </div>
          <a className="nav-contact" href="#contact">Contact <ArrowUpRight size={15} /></a>
        </nav>
      </header>
      <main>
        <NameIntro />
        <div className="hero-group"><HeroSection /><SkillsMarquee /></div>
        <AboutSection /><EducationJourney /><Certifications /><SkillsSection /><ProjectsSection />
        <ResearchSection /><ExperienceSection />
      </main>
      <ScrollScene id="contact">
        <section className="portfolio-frame portfolio-contact">
          <p className="portfolio-kicker">Basavan Bagewadi, Karnataka</p>
          <h2>Get in <em>touch.</em></h2>
          <div className="portfolio-actions">
            <a className="portfolio-button primary" href="mailto:rajumthpt@gmail.com">rajumthpt@gmail.com <ArrowUpRight size={17} /></a>
            <a className="portfolio-button" href="tel:+919663319527">+91 96633 19527</a>
          </div>
          <div className="contact-social">
            <a href="https://github.com/RAJUMATH9663">GitHub <ArrowUpRight size={16} /></a>
            <a href="https://www.linkedin.com/in/rajashekhar-matapati-4b5909244">LinkedIn <ArrowUpRight size={16} /></a>
          </div>
        </section>
        <FooterSection />
      </ScrollScene>
    </div>
  );
}

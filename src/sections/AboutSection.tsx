import { useEffect, useRef } from 'react';

const metrics = [
  { label: 'Reported defects resolved', value: 100, suffix: '+' },
  { label: 'Research papers authored', value: 2, suffix: '' },
  { label: 'BCA CGPA out of 10', value: 8.67, suffix: '' },
];

export default function AboutSection() {
  const about = useRef<HTMLElement>(null);

  useEffect(() => {
    const block = about.current;
    if (!block || !('IntersectionObserver' in window)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const frames = new Set<number>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.setAttribute('data-visible', '');
        const number = entry.target.querySelector<HTMLElement>('[data-count]');
        if (!number || preference.matches) continue;

        const finalText = number.dataset.count!;
        const target = Number(finalText);
        const decimals = finalText.split('.')[1]?.length ?? 0;
        const start = performance.now();
        let frame = 0;
        const tick = (now: number) => {
          frames.delete(frame);
          const progress = Math.min(1, (now - start) / 950);
          const value = target * (1 - (1 - progress) ** 3);
          number.textContent = progress === 1 ? finalText : value.toFixed(decimals);
          if (progress < 1) {
            frame = requestAnimationFrame(tick);
            frames.add(frame);
          }
        };
        tick(start);
      }
    }, { threshold: 0.12 });

    const applyPreference = () => {
      observer.disconnect();
      for (const frame of frames) cancelAnimationFrame(frame);
      frames.clear();
      block.querySelectorAll<HTMLElement>('[data-count]').forEach((number) => {
        number.textContent = number.dataset.count!;
      });
      if (!preference.matches) {
        block.querySelectorAll('[data-about-reveal]:not([data-visible])').forEach((part) => observer.observe(part));
      }
    };
    applyPreference();
    preference.addEventListener('change', applyPreference);
    return () => {
      preference.removeEventListener('change', applyPreference);
      observer.disconnect();
      for (const frame of frames) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={about} id="about" className="portfolio-frame portfolio-about">
      <div className="about-highlights">
        <div className="about-grid" id="overview">
          <div className="about-heading" data-about-reveal="">
            <p className="portfolio-kicker">About me</p>
            <h2><span className="about-line"><span>Development</span></span>{' '}
              <span className="about-line"><span>&amp; <em>quality.</em></span></span></h2>
          </div>
          <div className="about-copy" data-about-reveal="">
            <p data-about-reveal="">I’m a BCA graduate working on client-facing web applications at V G Parekh. My work spans database design, booking rules, WordPress plugins, and the tests that check how a feature behaves in use.</p>
            <p data-about-reveal="">I use Codex, Claude, and Gemini during implementation. I review, modify, debug, and test the code they generate before it goes into a project.</p>
            <p className="about-languages" data-about-reveal=""><strong>Languages</strong> · English, Kannada, Hindi</p>
          </div>
        </div>
        <dl className="portfolio-stats">
          {metrics.map(({ label, value, suffix }) => (
            <div key={label} data-about-reveal="">
              <dt>{label}</dt>
              <dd><span className="sr-only">{value}{suffix}</span>
                <span aria-hidden="true"><span data-count={value}>{value}</span>{suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import './DeliveredWork.css';

const DELIVERED = [
  { name: 'NXRA Digital', description: 'Digital agency website', url: 'https://nxra-digital.vercel.app/', tone: '#0071E3', kind: 'Agency' },
  { name: 'Pallaki Residency', description: 'Hotel and hospitality website', url: 'https://pallaki-residency.vercel.app/', tone: '#C2410C', kind: 'Hospitality' },
  { name: 'Chetana 2026', description: 'College memories site', url: 'https://chetana-2026-batch.vercel.app/', tone: '#7B3FC4', kind: 'Community' },
  { name: 'Farm Voice Report', description: 'Voice-based farm reporting tool', url: 'https://farm-voice-report.vercel.app/', tone: '#11843F', kind: 'Agritech' },
  { name: 'Sachin Influence Media', description: 'Influencer tracking, audience insights, and performance reporting', tone: '#DB2777', kind: 'Analytics' },
];
const pad = (n: number) => String(n).padStart(2, '0');
const host = (url?: string) => (url ? new URL(url).host : 'private build');
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('');

export default function DeliveredWork() {
  const section = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const block = section.current;
    if (!block) return;
    if (!window.IntersectionObserver) { block.setAttribute('data-visible', ''); return; }
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { block.setAttribute('data-visible', ''); watch.disconnect(); }
    }, { threshold: .15 });
    watch.observe(block);
    return () => watch.disconnect();
  }, []);

  // The floating preview trails the pointer across the list (mouse only).
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || !preview.current || !section.current) return;
    const box = section.current.getBoundingClientRect();
    preview.current.style.setProperty('--px', `${event.clientX - box.left}px`);
    preview.current.style.setProperty('--py', `${event.clientY - box.top}px`);
  };
  const active = hovered === null ? null : DELIVERED[hovered];

  return (
    <section ref={section} id="delivered" className="dlv" aria-labelledby="dlv-title" onPointerMove={follow}>
      <div className="portfolio-frame">
        <header className="dlv-head">
          <div>
            <p className="portfolio-kicker">Client work</p>
            <h2 id="dlv-title">Freelance &amp; <em>delivered</em> work.</h2>
          </div>
          <p className="dlv-total"><strong>{pad(DELIVERED.length)}</strong> projects shipped for clients and communities</p>
        </header>

        <ol className="dlv-list" onPointerLeave={() => setHovered(null)}>
          {DELIVERED.map(({ name, description, url, tone, kind }, i) => {
            const body = (
              <>
                <span className="dlv-index">{pad(i + 1)}</span>
                <span className="dlv-name">{name}</span>
                <span className="dlv-desc">{description}</span>
                <span className={`dlv-status${url ? ' is-live' : ''}`}>
                  {url ? <><i aria-hidden="true" />Live</> : <><Lock size={12} aria-hidden="true" />Private</>}
                </span>
                <span className="dlv-arrow" aria-hidden="true">{url ? <ArrowUpRight size={22} /> : null}</span>
              </>
            );
            return (
              <li key={name} className="dlv-row" style={{ '--tone': tone, '--i': i } as CSSProperties}
                onPointerEnter={() => setHovered(i)} data-kind={kind}>
                {url
                  ? <a href={url} target="_blank" rel="noreferrer" onFocus={() => setHovered(i)} onBlur={() => setHovered(null)}>{body}<span className="sr-only"> (opens in a new tab)</span></a>
                  : <div className="dlv-static">{body}</div>}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Decorative preview card; the list itself carries all the information. */}
      <div ref={preview} className="dlv-preview" data-on={active ? '' : undefined} aria-hidden="true"
        style={{ '--tone': active?.tone ?? '#0071E3' } as CSSProperties}>
        <div className="dlv-preview-bar"><i /><i /><i /><span>{host(active?.url)}</span></div>
        <div className="dlv-preview-body">
          <span className="dlv-preview-mono">{active ? initials(active.name) : ''}</span>
          <span className="dlv-preview-kind">{active?.kind}</span>
          <span className="dlv-preview-lines"><i /><i /><i /></span>
        </div>
      </div>
    </section>
  );
}

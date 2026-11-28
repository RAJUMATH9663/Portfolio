import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown, Cloud, Quote, ShieldCheck } from 'lucide-react';
import './ResearchSection.css';

const papers = [
  {
    field: 'Cloud computing', icon: Cloud, tone: '#0071E3', figure: 'servers' as const,
    title: 'Energy-Efficient Virtual Machine Consolidation in Cloud Data Centers Using LSTM-Based Workload Prediction',
    question: 'Can a forecast of CPU demand help decide when to move virtual machines and consolidate servers?',
    method: 'I studied LSTM workload prediction using PlanetLab traces and CloudSim simulations. I compared predictive and threshold-based allocation using energy consumption, resource utilization, VM migrations, and SLA violations.',
    keywords: ['LSTM', 'PlanetLab traces', 'CloudSim', 'Energy use', 'SLA violations'],
  },
  {
    field: 'Language models', icon: ShieldCheck, tone: '#7B3FC4', figure: 'claims' as const,
    title: 'Reducing AI Hallucinations Using Retrieval-Augmented Generation and Claim-Level Fact Verification',
    question: 'How can a system check whether evidence supports each claim in a generated answer?',
    method: 'I proposed a framework that retrieves evidence, extracts claims, verifies them, and validates citations. I designed an evaluation using TruthfulQA, HaluEval, and RAGTruth, measuring precision, recall, F1-score, and factual consistency.',
    keywords: ['RAG', 'Claim extraction', 'TruthfulQA', 'HaluEval', 'RAGTruth'],
  },
];
const pad = (n: number) => String(n).padStart(2, '0');

/* Paper 01: a forecast line, then VMs hop onto fewer servers and the spare ones power down. */
function ServersFigure() {
  const vms = [
    { x: 0, y: 0, to: [0, 0] }, { x: 0, y: 1, to: [0, 1] }, { x: 1, y: 0, to: [1, 0] },
    { x: 2, y: 0, to: [0, 2] }, { x: 3, y: 0, to: [1, 1] }, { x: 3, y: 1, to: [1, 2] },
  ];
  return (
    <svg className="fig fig-servers" viewBox="0 0 320 190" aria-hidden="true">
      <path className="fig-forecast" d="M10 52 C 40 30, 60 60, 90 40 S 140 20, 170 44 S 230 64, 260 30 S 300 34, 310 26" />
      <path className="fig-forecast-ghost" d="M10 52 C 40 30, 60 60, 90 40 S 140 20, 170 44" />
      {[0, 1, 2, 3].map((s) => (
        <g key={s} className={`fig-server${s > 1 ? ' is-spare' : ''}`} transform={`translate(${22 + s * 74} 78)`}>
          <rect width="58" height="100" rx="8" />
          <circle className="fig-led" cx="47" cy="11" r="3" />
        </g>
      ))}
      {vms.map((vm, i) => (
        <rect key={i} className="fig-vm" width="42" height="22" rx="4"
          x={30 + vm.x * 74} y={96 + vm.y * 26}
          style={{ '--dx': `${(vm.to[0] - vm.x) * 74}px`, '--dy': `${(vm.to[1] - vm.y) * 26}px`, '--k': i } as CSSProperties} />
      ))}
    </svg>
  );
}

/* Paper 02: an answer split into claims, each checked against retrieved evidence. */
function ClaimsFigure() {
  const claims = [{ y: 34, ok: true }, { y: 78, ok: false }, { y: 122, ok: true }];
  return (
    <svg className="fig fig-claims" viewBox="0 0 320 190" aria-hidden="true">
      {claims.map(({ y, ok }, i) => (
        <g key={y} style={{ '--k': i } as CSSProperties}>
          <rect className="fig-claim" x="14" y={y - 14} width="150" height="28" rx="7" />
          <rect className="fig-claim-line" x="26" y={y - 3} width={i === 1 ? 96 : 116} height="6" rx="3" />
          <path className="fig-link" d={`M164 ${y} C 196 ${y}, 204 ${38 + i * 50}, 232 ${38 + i * 50}`} />
          <circle className={`fig-verdict ${ok ? 'is-ok' : 'is-bad'}`} cx="186" cy={y} r="11" />
          <path className="fig-mark" d={ok ? `M181 ${y} l4 4 l7 -8` : `M182 ${y - 4} l8 8 M190 ${y - 4} l-8 8`} />
        </g>
      ))}
      {[0, 1, 2].map((d) => (
        <g key={d} className="fig-doc" transform={`translate(232 ${20 + d * 50})`}>
          <rect width="74" height="36" rx="6" />
          <rect className="fig-doc-line" x="10" y="10" width="46" height="4" rx="2" />
          <rect className="fig-doc-line" x="10" y="20" width="32" height="4" rx="2" />
        </g>
      ))}
    </svg>
  );
}

function Paper({ paper, index }: { paper: (typeof papers)[number]; index: number }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const Icon = paper.icon;
  return (
    <article className="paper" style={{ '--tone': paper.tone, '--i': index } as CSSProperties}>
      <div className="paper-figure">
        {paper.figure === 'servers' ? <ServersFigure /> : <ClaimsFigure />}
        <span className="paper-no" aria-hidden="true">{pad(index + 1)}</span>
      </div>
      <div className="paper-body">
        <p className="paper-field"><Icon size={15} aria-hidden="true" />{paper.field}<span>Paper {pad(index + 1)}</span></p>
        <h3>{paper.title}</h3>
        <blockquote className="paper-question"><Quote size={18} aria-hidden="true" /><p>{paper.question}</p></blockquote>
        <ul className="paper-keys" aria-label="Keywords">{paper.keywords.map((k) => <li key={k}>{k}</li>)}</ul>
        <button type="button" className="paper-toggle" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
          Method and evaluation <ChevronDown size={18} aria-hidden="true" />
        </button>
        <div id={panel} className="paper-method" data-open={open || undefined} role="region" aria-label={`${paper.field} method`}>
          <div><p>{paper.method}</p></div>
        </div>
      </div>
    </article>
  );
}

export default function ResearchSection() {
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
    <section ref={section} id="research" className="papers" aria-labelledby="papers-title">
      <div className="portfolio-frame">
        <header className="papers-head">
          <p className="portfolio-kicker">Research</p>
          <h2 id="papers-title">Research <em>papers.</em></h2>
          <p className="papers-lede">Two questions I studied: using forecasts to save energy in data centres, and checking AI answers claim by claim.</p>
        </header>
        <div className="papers-grid">
          {papers.map((paper, i) => <Paper key={paper.title} paper={paper} index={i} />)}
        </div>
      </div>
    </section>
  );
}

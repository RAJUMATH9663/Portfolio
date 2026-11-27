import { useEffect, useRef } from 'react';

const TECH_ROW_1 = [
  'Python 🐍',
  'PHP 🐘',
  'Django 💚',
  'Laravel 🔴',
  'React ⚛️',
  'WordPress 📝',
  'QA Engineering 🛡️',
  'LangChain 🔗',
  'LangGraph 🕸️',
];

const TECH_ROW_2 = [
  'Neo4j 📊',
  'Docker 🐳',
  'MySQL 🐬',
  'PostgreSQL 🐘',
  'MongoDB 🍃',
  'AWS Cloud ☁️',
  'Ragas 🧪',
  'Opik 🔍',
  'Git & GitHub 🐙',
];

function MarqueeRow({
  items,
  rowRef,
}: {
  items: string[];
  rowRef: React.RefObject<HTMLDivElement>;
}) {
  const tripled = [...items, ...items, ...items, ...items];
  return (
    <div className="w-full flex justify-center overflow-hidden py-2">
      <div ref={rowRef} className="flex gap-4" style={{ willChange: 'transform' }}>
        {tripled.map((item, i) => (
          <div
            key={i}
            className="flex-shrink-0 px-6 py-3 rounded-2xl bg-[#141416] border border-[#D7E2EA]/15 text-[#D7E2EA] font-semibold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 shadow-lg hover:border-[#B600A8] transition-colors"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const section = sectionRef.current;
      if (!section || !row1Ref.current || !row2Ref.current) return;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.35;
      row1Ref.current.style.transform = `translateX(${offset - 300}px)`;
      row2Ref.current.style.transform = `translateX(${-(offset - 300)}px)`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-24 flex flex-col gap-4 overflow-hidden border-y border-[#D7E2EA]/10"
      style={{ backgroundColor: '#0C0C0C' }}
    >
      <MarqueeRow items={TECH_ROW_1} rowRef={row1Ref} />
      <MarqueeRow items={TECH_ROW_2} rowRef={row2Ref} />
    </section>
  );
}

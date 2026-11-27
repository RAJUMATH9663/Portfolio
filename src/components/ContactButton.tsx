interface ContactButtonProps {
  label?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  target?: string;
  download?: boolean | string;
  className?: string;
}

export default function ContactButton({
  label = 'Contact Me',
  href = '#contact',
  variant = 'primary',
  target,
  download,
  className = '',
}: ContactButtonProps) {
  const isExternal = href.startsWith('http') || href.endsWith('.pdf');
  const targetAttr = target || (isExternal ? '_blank' : undefined);
  const relAttr = isExternal ? 'noopener noreferrer' : undefined;

  if (variant === 'secondary') {
    return (
      <a
        href={href}
        target={targetAttr}
        rel={relAttr}
        download={download}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium uppercase tracking-widest px-7 py-3 sm:px-9 sm:py-3.5 text-xs sm:text-sm transition-all duration-300 hover:scale-105 ${className}`}
        style={{
          backgroundColor: 'rgba(215, 226, 234, 0.1)',
          color: '#D7E2EA',
          border: '1px solid rgba(215, 226, 234, 0.3)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {label}
      </a>
    );
  }

  if (variant === 'outline') {
    return (
      <a
        href={href}
        target={targetAttr}
        rel={relAttr}
        download={download}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium uppercase tracking-widest px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm transition-all duration-300 hover:bg-[#D7E2EA] hover:text-[#0C0C0C] ${className}`}
        style={{
          color: '#D7E2EA',
          border: '1.5px solid #D7E2EA',
        }}
      >
        {label}
      </a>
    );
  }

  return (
    <a
      href={href}
      target={targetAttr}
      rel={relAttr}
      download={download}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full text-white font-medium uppercase tracking-widest px-8 py-3.5 sm:px-10 sm:py-4 text-xs sm:text-sm md:text-base transition-transform duration-300 hover:scale-105 active:scale-95 ${className}`}
      style={{
        background:
          'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
        boxShadow: '0px 4px 16px rgba(181, 1, 167, 0.35), 4px 4px 12px #7721B1 inset',
        outline: '2px solid #FFFFFF',
        outlineOffset: '-3px',
      }}
    >
      {label}
    </a>
  );
}

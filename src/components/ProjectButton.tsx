interface ProjectButtonProps {
  href?: string;
  label?: string;
  target?: string;
}

/** Ghost/outline pill button used on project cards. */
export default function ProjectButton({
  href = '#',
  label = 'View Project',
  target,
}: ProjectButtonProps) {
  const isExternal = href.startsWith('http');
  const targetAttr = target || (isExternal ? '_blank' : undefined);
  const relAttr = isExternal ? 'noopener noreferrer' : undefined;

  return (
    <a
      href={href}
      target={targetAttr}
      rel={relAttr}
      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA] font-medium uppercase tracking-widest px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm hover:bg-[#D7E2EA] hover:text-[#0C0C0C] transition-all duration-200 shadow-md"
    >
      {label}
    </a>
  );
}

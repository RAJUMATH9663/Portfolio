import { ArrowUp } from 'lucide-react';

export default function FooterSection() {
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-frame">
        <span>© 2026 Rajashekhar I Matapati</span>
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </div>
    </footer>
  );
}

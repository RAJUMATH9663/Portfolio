import { useState, type FormEvent } from 'react';
import FadeIn from '../components/FadeIn';
import { Mail, MapPin, Sparkles, Send, CheckCircle, Github, FileText } from 'lucide-react';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 6000);
  };

  return (
    <section
      id="contact"
      className="relative flex flex-col items-center px-6 sm:px-10 md:px-16 py-24 sm:py-32"
      style={{ backgroundColor: '#0C0C0C' }}
    >
      <div className="max-w-5xl w-full mx-auto flex flex-col items-center gap-16">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center gap-3">
          <FadeIn delay={0} y={40}>
            <span className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[#B600A8] font-mono">
              Get In Touch
            </span>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight mt-2"
              style={{ fontSize: 'clamp(2.5rem, 8vw, 110px)' }}
            >
              Let&rsquo;s Connect
            </h2>
            <p className="text-sm sm:text-base text-[#D7E2EA]/80 max-w-2xl mx-auto mt-4 font-light leading-relaxed">
              Looking for a Backend or AI Engineer? Let&rsquo;s discuss how my experience can bring value to your team.
            </p>
          </FadeIn>
        </div>

        {/* Availability Banner */}
        <FadeIn delay={0.15} y={20} className="w-full">
          <div className="p-6 rounded-2xl bg-gradient-to-r from-[#18011F] via-[#141416] to-[#18011F] border border-emerald-500/40 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <h4 className="font-bold text-sm sm:text-base text-white uppercase tracking-wider">
                  Currently Available
                </h4>
                <p className="text-xs sm:text-sm text-[#D7E2EA]/75 mt-0.5">
                  I&apos;m actively looking for Backend / AI Engineer roles. Open to remote, hybrid, and on-site opportunities across India and globally.
                </p>
              </div>
            </div>
            <a
              href="mailto:rajumthpt@gmail.com"
              className="flex-shrink-0 text-xs font-mono font-semibold uppercase tracking-wider px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
            >
              Email Directly &rarr;
            </a>
          </div>
        </FadeIn>

        {/* Contact Info Cards Grid */}
        <FadeIn delay={0.25} y={30} className="w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Email Card */}
            <a
              href="mailto:rajumthpt@gmail.com"
              className="p-6 rounded-2xl bg-[#141416]/90 border border-[#D7E2EA]/15 backdrop-blur-md flex flex-col gap-3 hover:border-[#B600A8] transition-all group shadow-lg"
            >
              <div className="w-10 h-10 rounded-xl bg-[#B600A8]/20 text-[#B600A8] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mail size={20} />
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/60">
                Direct Email
              </span>
              <span className="text-base font-semibold text-[#D7E2EA] group-hover:text-[#B600A8] transition-colors">
                rajumthpt@gmail.com
              </span>
            </a>

            {/* Location Card */}
            <div className="p-6 rounded-2xl bg-[#141416]/90 border border-[#D7E2EA]/15 backdrop-blur-md flex flex-col gap-3 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-[#7621B0]/20 text-[#7621B0] flex items-center justify-center">
                <MapPin size={20} />
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/60">
                Location
              </span>
              <span className="text-base font-semibold text-[#D7E2EA]">
                Vijayapura, Karnataka, India
              </span>
            </div>

            {/* Availability Card */}
            <div className="p-6 rounded-2xl bg-[#141416]/90 border border-[#D7E2EA]/15 backdrop-blur-md flex flex-col gap-3 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-[#BE4C00]/20 text-orange-400 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/60">
                Work Mode
              </span>
              <span className="text-base font-semibold text-[#D7E2EA]">
                Remote, Hybrid & On-Site
              </span>
            </div>
          </div>
        </FadeIn>

        {/* Interactive Contact Form */}
        <FadeIn delay={0.35} y={30} className="w-full">
          <div className="p-8 sm:p-10 rounded-3xl bg-[#141416]/80 border border-[#D7E2EA]/15 backdrop-blur-md shadow-2xl">
            <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-wide text-white mb-6 text-center">
              Send a Message
            </h3>

            {submitted ? (
              <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col items-center gap-3 text-center">
                <CheckCircle size={40} className="text-emerald-400" />
                <h4 className="text-lg font-bold text-white uppercase tracking-wide">
                  Message Sent Successfully!
                </h4>
                <p className="text-sm text-[#D7E2EA]/80 max-w-md">
                  Thank you for reaching out, Rajashekhar will get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/70">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="px-4 py-3 rounded-xl bg-[#0C0C0C] border border-[#D7E2EA]/20 text-[#D7E2EA] placeholder-[#D7E2EA]/30 focus:outline-none focus:border-[#B600A8] transition-colors text-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/70">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="px-4 py-3 rounded-xl bg-[#0C0C0C] border border-[#D7E2EA]/20 text-[#D7E2EA] placeholder-[#D7E2EA]/30 focus:outline-none focus:border-[#B600A8] transition-colors text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#D7E2EA]/70">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Hello Rajashekhar, I would like to discuss..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-[#0C0C0C] border border-[#D7E2EA]/20 text-[#D7E2EA] placeholder-[#D7E2EA]/30 focus:outline-none focus:border-[#B600A8] transition-colors text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-white font-medium uppercase tracking-widest text-xs sm:text-sm transition-transform duration-300 hover:scale-105 active:scale-95 shadow-lg"
                  style={{
                    background:
                      'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
                  }}
                >
                  <Send size={16} />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </FadeIn>

        {/* Quick Social Links */}
        <FadeIn delay={0.45} y={20}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://github.com/RajashekharMatapati"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141416] border border-[#D7E2EA]/20 text-[#D7E2EA] text-xs uppercase font-mono tracking-wider hover:border-[#B600A8] transition-all"
            >
              <Github size={16} className="text-[#B600A8]" />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.rajashekarmatapati.in/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141416] border border-[#D7E2EA]/20 text-[#D7E2EA] text-xs uppercase font-mono tracking-wider hover:border-[#B600A8] transition-all"
            >
              <FileText size={16} className="text-orange-400" />
              <span>Resume PDF</span>
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}


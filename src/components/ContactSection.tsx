import React, { useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Mail, Send } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/projects';
import { StudioButton } from './CinematicMotion';

/**
 * 7) CONTACT + LOOP BACK TO HERO:
 * Keeps "LET'S BUILD intelligent SYSTEMS." layout, availability badge, glass form,
 * #FF4D2E CTA, social buttons, plus bottom scroll-loop CTA that returns to PORTFOLIO hero
 * and replays the particle/dither reveal.
 */
export function ContactSection({ onReplayHero }: { onReplayHero: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${name.trim() || 'Visitor'}`,
    );
    const body = encodeURIComponent(
      `From: ${name.trim() || 'Anonymous'} (${email.trim() || 'no-email'})\n\n${message.trim()}`,
    );
    window.location.href = `mailto:${PORTFOLIO_PROFILE.email}?subject=${subject}&body=${body}`;
    setSent(true);
    setTimeout(() => setSent(false), 3500);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  return (
    <section
      id="contact-form"
      className="relative z-10 px-6 sm:px-10 pt-20 sm:pt-28 pb-16 max-w-[1380px] mx-auto border-t border-white/[0.08]"
    >
      <div className="cinema-reveal grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#FF4D2E]/40 bg-[#FF4D2E]/10 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF4D2E]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D2E] animate-pulse" />
            Available for AI &amp; ML Roles · Chennai / Remote
          </div>

          <h2 className="text-[clamp(2.5rem,5.6vw,4.8rem)] font-black uppercase leading-[0.94] tracking-[-0.04em] text-white">
            LET&apos;S BUILD{' '}
            <span className="font-editorial italic font-normal lowercase text-[#FF4D2E] tracking-normal">
              intelligent
            </span>{' '}
            SYSTEMS.
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md">
            Have an AI/ML problem, research prototype, or product engineering role in
            mind? Reach out directly or inspect my repositories below.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={PORTFOLIO_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Profile"
              className="w-11 h-11 rounded-full border border-white/[0.14] bg-white/[0.03] flex items-center justify-center text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              aria-label="Email Chandra"
              className="w-11 h-11 rounded-full border border-white/[0.14] bg-white/[0.03] flex items-center justify-center text-white hover:border-[#FF4D2E] hover:text-[#FF4D2E] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/[0.14] bg-white/[0.03] font-mono-tech text-[11px] text-zinc-300 hover:border-[#FF4D2E] hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#FF4D2E]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Email' : PORTFOLIO_PROFILE.email}
            </button>
            <StudioButton href={PORTFOLIO_PROFILE.projectsRepoUrl} variant="outline">
              All Projects <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        </div>

        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] p-6 sm:p-8 space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-2 block">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl bg-black/60 border border-white/[0.12] focus:border-[#FF4D2E] outline-none px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors"
                />
              </label>

              <label className="space-y-2 block">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full rounded-xl bg-black/60 border border-white/[0.12] focus:border-[#FF4D2E] outline-none px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors"
                />
              </label>
            </div>

            <label className="space-y-2 block">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                Project / Message
              </span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the AI system or opportunity..."
                className="w-full rounded-xl bg-black/60 border border-white/[0.12] focus:border-[#FF4D2E] outline-none px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors resize-none"
              />
            </label>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FF4D2E] text-black font-mono-tech text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors shadow-[0_0_28px_rgba(255,77,46,0.4)]"
            >
              {sent ? <Check className="w-4 h-4" /> : <Send className="w-3.5 h-3.5" />}
              {sent ? 'Opening Mail Client...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>

      {/* Scroll-Loop CTA returning to PORTFOLIO hero and replaying particle reveal */}
      <div className="mt-20 pt-10 border-t border-white/[0.08] flex flex-col items-center text-center gap-4">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-500">
          END OF REEL
        </span>
        <button
          type="button"
          onClick={onReplayHero}
          className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full border border-white/[0.15] bg-white/[0.03] hover:border-[#FF4D2E] hover:bg-[#FF4D2E]/10 transition-all"
        >
          <span className="chrome-text text-sm sm:text-base font-extrabold uppercase tracking-[0.18em]">
            LOOP BACK TO PORTFOLIO
          </span>
          <ArrowUp className="w-4 h-4 text-[#FF4D2E] group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>
    </section>
  );
}

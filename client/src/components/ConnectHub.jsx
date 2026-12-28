import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal.jsx';
import { SocialIcon } from './SocialIcons.jsx';

const ACCENT_STYLES = {
  instagram: 'hover:border-pink-400/50 hover:shadow-[0_24px_60px_-24px_rgba(244,114,182,0.4)]',
  youtube: 'hover:border-red-400/50 hover:shadow-[0_24px_60px_-24px_rgba(248,113,113,0.4)]',
  discord: 'hover:border-indigo-400/50 hover:shadow-[0_24px_60px_-24px_rgba(129,140,248,0.45)]',
  cyan: 'hover:border-cyan-400/50 hover:shadow-[0_24px_60px_-24px_rgba(34,211,238,0.4)]',
  violet: 'hover:border-violet-400/50 hover:shadow-[0_24px_60px_-24px_rgba(167,139,250,0.4)]',
  emerald: 'hover:border-emerald-400/50 hover:shadow-[0_24px_60px_-24px_rgba(52,211,153,0.4)]',
  amber: 'hover:border-amber-400/50 hover:shadow-[0_24px_60px_-24px_rgba(251,191,36,0.4)]',
  neutral: 'hover:border-accent/50 hover:shadow-glow',
};

const ICON_TINT = {
  instagram: 'text-pink-400 bg-pink-500/10 border-pink-400/30',
  youtube: 'text-red-400 bg-red-500/10 border-red-400/30',
  discord: 'text-indigo-400 bg-indigo-500/10 border-indigo-400/30',
  cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-400/30',
  violet: 'text-violet-400 bg-violet-500/10 border-violet-400/30',
  emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-400/30',
  amber: 'text-amber-400 bg-amber-500/10 border-amber-400/30',
  neutral: 'text-accent bg-accent/10 border-accent/30',
};

export default function ConnectHub({ site, socialLinks = [] }) {
  return (
    <section id="connect" className="relative px-4 pb-28 pt-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
            04 / Connect
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Find {site.brandName} online.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
            Reach out directly for Roblox development, writing, or economics discussions through any of the official links below.
          </p>
        </Reveal>

        <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-3">
          {socialLinks.map((link) => {
            const key = (link.accent || link.platform || 'neutral').toLowerCase();
            const cardAccent = ACCENT_STYLES[key] || ACCENT_STYLES.neutral;
            const iconStyle = ICON_TINT[key] || ICON_TINT.neutral;

            return (
              <StaggerItem key={link.id}>
                <motion.a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -6 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className={`glass-panel group flex h-full flex-col rounded-2xl p-7 transition-all duration-300 ${cardAccent} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${iconStyle}`}
                    >
                      <SocialIcon
                        accent={link.accent}
                        platform={link.platform}
                        className="h-5 w-5"
                      />
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 transition group-hover:border-white/25 group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-bold text-white">
                    {link.platform}
                  </h3>
                  {link.handle && (
                    <p className="mt-1 font-mono text-xs text-accent">
                      {link.handle}
                    </p>
                  )}
                  {link.description && (
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                      {link.description}
                    </p>
                  )}

                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-200 transition group-hover:text-accent">
                    Visit {link.platform}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </motion.a>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}

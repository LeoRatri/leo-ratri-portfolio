import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Sparkles } from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';
import { SocialIcon } from './SocialIcons.jsx';

export default function Hero({ site, socialLinks = [] }) {
  return (
    <section
      id="top"
      className="relative flex min-h-[96vh] items-center overflow-hidden px-4 pb-20 pt-32 sm:px-6 lg:pt-36"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
        {/* Left copy column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex flex-wrap items-center gap-2.5"
          >
            {site.heroBadge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.16em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                {site.heroBadge}
              </span>
            )}
            {site.availabilityLabel && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-300">
                <span className="pulse-ring relative h-2 w-2 rounded-full bg-accent" />
                {site.availabilityLabel}
              </span>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            <span className="text-gradient-accent">{site.brandName}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 font-display text-xl font-medium text-slate-200 sm:text-2xl"
          >
            {site.heroHeadline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
          >
            {site.heroSubheadline || site.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton href="#projects" variant="primary">
              Explore Work
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton href="#connect" variant="secondary">
              Connect Directly
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
          </motion.div>

          {/* Quick Social Links */}
          {socialLinks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-wrap items-center gap-2.5"
            >
              <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">
                Links
              </span>
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-accent/45 hover:bg-accent/10 hover:text-white"
                >
                  <SocialIcon accent={link.accent} platform={link.platform} className="h-3.5 w-3.5 text-accent" />
                  <span>{link.platform}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </a>
              ))}
            </motion.div>
          )}
        </div>

        {/* Right abstract geometric visual (no stock photos) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md lg:col-span-5"
          aria-hidden="true"
        >
          <div className="glass-panel relative aspect-square overflow-hidden rounded-[2rem] p-8 shadow-glow">
            {/* Inner glow */}
            <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-accent/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-accent-secondary/20 blur-3xl" />

            {/* Rotating geometric orbital rings */}
            <motion.svg
              viewBox="0 0 360 360"
              className="h-full w-full"
              initial={false}
            >
              <defs>
                <linearGradient id="lrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgb(var(--accent-rgb))" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="rgb(var(--accent-2-rgb))" stopOpacity="0.7" />
                </linearGradient>
              </defs>

              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '180px 180px' }}
              >
                <circle
                  cx="180"
                  cy="180"
                  r="142"
                  fill="none"
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <circle cx="180" cy="38" r="5" fill="rgb(var(--accent-rgb))" />
                <circle cx="180" cy="322" r="3.5" fill="rgb(var(--accent-2-rgb))" />
              </motion.g>

              <motion.g
                animate={{ rotate: -360 }}
                transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '180px 180px' }}
              >
                <polygon
                  points="180,68 277,124 277,236 180,292 83,236 83,124"
                  fill="none"
                  stroke="url(#lrGrad)"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <circle cx="277" cy="124" r="4" fill="rgb(var(--accent-rgb))" />
              </motion.g>

              <motion.g
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '180px 180px' }}
              >
                <rect
                  x="126"
                  y="126"
                  width="108"
                  height="108"
                  rx="24"
                  fill="rgba(10,14,22,0.85)"
                  stroke="url(#lrGrad)"
                  strokeWidth="1.8"
                />
                <text
                  x="180"
                  y="190"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontFamily="Space Grotesk, sans-serif"
                  fontWeight="700"
                  fontSize="42"
                  letterSpacing="-1"
                >
                  LR
                </text>
              </motion.g>
            </motion.svg>

            {/* Bottom discipline tags strip */}
            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#07090e]/80 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md">
              <span className="text-accent">Roblox</span>
              <span className="text-slate-600">/</span>
              <span>Writing</span>
              <span className="text-slate-600">/</span>
              <span className="text-accent-secondary">Economics</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

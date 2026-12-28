import React from 'react';
import {
  BookOpen,
  Code2,
  Feather,
  Gamepad2,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './Reveal.jsx';

const ICON_MAP = {
  gamepad: Gamepad2,
  feather: Feather,
  'trending-up': TrendingUp,
  layers: Layers,
  sparkles: Sparkles,
  code: Code2,
  book: BookOpen,
};

export default function AboutWork({ site, pillars = [], highlights = [] }) {
  return (
    <section id="about" className="relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
            01 / About My Work
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {site.aboutTitle}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {site.aboutDescription}
          </p>
        </Reveal>

        {/* Three discipline pillars */}
        <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = ICON_MAP[pillar.icon] || Layers;
            return (
              <StaggerItem key={pillar.id || idx}>
                <article className="glass-panel glass-panel-hover group relative flex h-full flex-col rounded-2xl p-7">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                    {pillar.summary}
                  </p>

                  {Array.isArray(pillar.focusTags) && pillar.focusTags.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {pillar.focusTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Editable Work Highlights (only rendered once populated in /admin) */}
        {highlights.length > 0 && (
          <Reveal delay={0.12} className="mt-16">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-white">
                Work Highlights
              </h3>
              <span className="font-mono text-xs text-slate-500">
                {highlights.length} {highlights.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel glass-panel-hover rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    {item.label ? (
                      <span className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                        {item.label}
                      </span>
                    ) : (
                      <span />
                    )}
                    {item.dateLabel && (
                      <span className="font-mono text-xs text-slate-500">
                        {item.dateLabel}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h4>
                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

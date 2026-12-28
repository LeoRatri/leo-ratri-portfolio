import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, FolderPlus, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from './Reveal.jsx';
import Modal from './Modal.jsx';
import MagneticButton from './MagneticButton.jsx';

const CATEGORIES = ['All', 'Roblox', 'Writing', 'Economics', 'Other'];

export default function ProjectsShowcase({ projects = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter(
      (p) => (p.category || '').toLowerCase() === activeCategory.toLowerCase()
    );
  }, [projects, activeCategory]);

  return (
    <section id="projects" className="relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
              02 / Projects Showcase
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Selected work.
            </h2>
          </div>

          {/* Filter pills */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative rounded-full px-4 py-2 text-xs font-medium transition ${
                    isActive
                      ? 'text-slate-950'
                      : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent/40 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-accent shadow-glow-sm"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {projects.length === 0 ? (
          <Reveal delay={0.1} className="mt-12">
            <div className="glass-panel relative overflow-hidden rounded-3xl border border-dashed border-white/20 p-10 text-center sm:p-14">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
                <FolderPlus className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Projects ready to publish
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                No placeholder or fake projects are shown here. Add your real Roblox builds, writing works, or economic models anytime from the protected Admin Panel.
              </p>
              <div className="mt-7 flex justify-center">
                <MagneticButton to="/admin" variant="secondary">
                  Add Projects in Admin
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>
          </Reveal>
        ) : filtered.length === 0 ? (
          <Reveal className="mt-12">
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
              No projects published under <span className="text-white">{activeCategory}</span> yet.
            </div>
          </Reveal>
        ) : (
          <motion.div
            layout
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <motion.button
                  layout
                  key={project.id}
                  type="button"
                  onClick={() => setSelected(project)}
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-panel glass-panel-hover group flex h-full flex-col rounded-2xl p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {/* Abstract geometric header stripe */}
                  <div className="relative mb-5 flex h-28 w-full items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-accent/15 via-[#0d121d] to-accent-secondary/15 p-4">
                    <span className="rounded-full border border-white/15 bg-[#07090e]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-accent backdrop-blur">
                      {project.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {project.featured && (
                        <Sparkles className="h-4 w-4 text-accent" aria-label="Featured" />
                      )}
                      <Layers className="h-8 w-8 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:text-accent/35" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {project.status || 'Active'}
                    </span>
                    {project.year && (
                      <span className="font-mono text-[11px] text-slate-500">
                        {project.year}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold text-white transition group-hover:text-accent">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-400 line-clamp-3">
                    {project.summary}
                  </p>

                  {Array.isArray(project.tags) && project.tags.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                    Open details
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Project Detail Modal */}
        <Modal
          isOpen={Boolean(selected)}
          onClose={() => setSelected(null)}
          eyebrow={
            selected
              ? `${selected.category} · ${selected.status || 'Active'}${selected.year ? ` · ${selected.year}` : ''}`
              : ''
          }
          title={selected?.title}
        >
          {selected && (
            <div className="space-y-5">
              {selected.summary && (
                <p className="text-base leading-relaxed text-slate-200">
                  {selected.summary}
                </p>
              )}
              {selected.details && (
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 text-sm leading-7 text-slate-300 whitespace-pre-line">
                  {selected.details}
                </div>
              )}
              {Array.isArray(selected.tags) && selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {(selected.liveUrl || selected.repoUrl) && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {selected.liveUrl && (
                    <MagneticButton
                      href={selected.liveUrl}
                      target="_blank"
                      variant="primary"
                    >
                      {selected.liveLabel || 'Open Link'}
                      <ArrowUpRight className="h-4 w-4" />
                    </MagneticButton>
                  )}
                  {selected.repoUrl && (
                    <MagneticButton
                      href={selected.repoUrl}
                      target="_blank"
                      variant="secondary"
                    >
                      {selected.repoLabel || 'View Details'}
                      <ArrowUpRight className="h-4 w-4" />
                    </MagneticButton>
                  )}
                </div>
              )}
              <div className="border-t border-white/10 pt-4 text-right">
                <Link
                  to="/admin"
                  className="font-mono text-xs text-slate-500 transition hover:text-accent"
                >
                  Edit in Admin Panel →
                </Link>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
}

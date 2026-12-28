import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Clock, PenLine } from 'lucide-react';
import { Reveal } from './Reveal.jsx';
import Modal from './Modal.jsx';
import MagneticButton from './MagneticButton.jsx';

const WRITING_TYPES = ['All', 'Article', 'Story', 'Note', 'Economics'];

export default function WritingCorner({ writings = [] }) {
  const [filter, setFilter] = useState('All');
  const [activePost, setActivePost] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return writings;
    return writings.filter(
      (post) => (post.category || '').toLowerCase() === filter.toLowerCase()
    );
  }, [writings, filter]);

  return (
    <section id="writing" className="relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
              03 / Writing & Ideas Corner
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Articles, stories & notes.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {WRITING_TYPES.map((type) => {
              const active = filter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilter(type)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent/40 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </Reveal>

        {writings.length === 0 ? (
          <Reveal delay={0.1} className="mt-12">
            <div className="glass-panel grid items-center gap-6 rounded-3xl border border-dashed border-white/20 p-8 sm:grid-cols-[auto_1fr_auto] sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-secondary/35 bg-accent-secondary/10 text-accent-secondary">
                <PenLine className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Writing space ready for your first piece
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  Publish articles, short stories, Roblox design notes, or economics essays straight from the Admin Panel whenever they are ready.
                </p>
              </div>
              <div>
                <MagneticButton to="/admin" variant="secondary">
                  Open Editor
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>
          </Reveal>
        ) : filtered.length === 0 ? (
          <Reveal className="mt-12">
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
              No posts under <span className="text-white">{filter}</span> yet.
            </div>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((post) => (
                <motion.button
                  layout
                  key={post.id}
                  type="button"
                  onClick={() => setActivePost(post)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="glass-panel glass-panel-hover group flex h-full flex-col rounded-2xl p-7 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-accent-secondary/30 bg-accent-secondary/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-accent-secondary">
                      {post.category}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500">
                      {post.dateLabel && <span>{post.dateLabel}</span>}
                      {post.readTime && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {post.readTime}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold text-white transition group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-400 line-clamp-3">
                    {post.excerpt || post.content}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-accent">
                    <BookOpen className="h-3.5 w-3.5" />
                    Read entry
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}

        <Modal
          isOpen={Boolean(activePost)}
          onClose={() => setActivePost(null)}
          eyebrow={
            activePost
              ? `${activePost.category}${activePost.dateLabel ? ` · ${activePost.dateLabel}` : ''}${activePost.readTime ? ` · ${activePost.readTime}` : ''}`
              : ''
          }
          title={activePost?.title}
          maxWidth="max-w-3xl"
        >
          {activePost && (
            <div className="space-y-5">
              {activePost.excerpt && (
                <p className="border-l-2 border-accent pl-4 text-base italic leading-relaxed text-slate-300">
                  {activePost.excerpt}
                </p>
              )}
              <div className="text-[15px] leading-8 text-slate-200 whitespace-pre-line">
                {activePost.content || activePost.excerpt}
              </div>
              {Array.isArray(activePost.tags) && activePost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {activePost.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              {activePost.externalUrl && (
                <div className="pt-2">
                  <MagneticButton
                    href={activePost.externalUrl}
                    target="_blank"
                    variant="primary"
                  >
                    Open External Link
                    <ArrowUpRight className="h-4 w-4" />
                  </MagneticButton>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
}

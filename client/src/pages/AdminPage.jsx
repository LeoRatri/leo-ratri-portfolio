import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  FolderKanban,
  Layers,
  Link2,
  Lock,
  LogOut,
  Palette,
  PenLine,
  Plus,
  Save,
  Shield,
  Sparkles,
  Trash2,
  UserCog,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, THEME_PRESETS } from '../lib/api.js';

const TABS = [
  { id: 'site', label: 'Profile & Hero', icon: UserCog },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'writings', label: 'Writing', icon: PenLine },
  { id: 'highlights', label: 'Highlights', icon: Sparkles },
  { id: 'pillars', label: 'Work Pillars', icon: Layers },
  { id: 'socialLinks', label: 'Social Links', icon: Link2 },
  { id: 'security', label: 'Security', icon: Lock },
];

const EMPTY_TEMPLATES = {
  projects: {
    title: '',
    category: 'Roblox',
    status: 'Active',
    year: '',
    summary: '',
    details: '',
    tags: '',
    liveUrl: '',
    liveLabel: 'Open Link',
    repoUrl: '',
    repoLabel: 'View Details',
    featured: false,
  },
  writings: {
    title: '',
    category: 'Note',
    excerpt: '',
    content: '',
    dateLabel: '',
    readTime: '',
    tags: '',
    externalUrl: '',
    published: true,
  },
  highlights: {
    title: '',
    label: '',
    dateLabel: '',
    description: '',
  },
  pillars: {
    icon: 'layers',
    title: '',
    summary: '',
    focusTags: '',
  },
  socialLinks: {
    platform: '',
    handle: '',
    url: '',
    description: '',
    accent: 'neutral',
  },
};

const inputCls =
  'w-full rounded-xl border border-white/12 bg-[#07090e]/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';
const labelCls =
  'mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400';

export default function AdminPage({ onDataChange, onThemePreview }) {
  const [authState, setAuthState] = useState({
    loading: true,
    needsSetup: false,
    authenticated: false,
    username: null,
  });
  const [serverError, setServerError] = useState('');
  const [authForm, setAuthForm] = useState({ username: '', password: '', confirm: '' });
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState('site');
  const [portfolio, setPortfolio] = useState(null);
  const [siteDraft, setSiteDraft] = useState(null);
  const [savingSite, setSavingSite] = useState(false);

  const [editing, setEditing] = useState({ id: null, form: null });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  }, []);

  const loadAdminData = useCallback(async () => {
    const data = await api.getAdminPortfolio();
    setPortfolio(data);
    setSiteDraft(data.site);
    onThemePreview?.(data.site?.themePreset || 'cyan-obsidian');
  }, [onThemePreview]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await api.getAuthStatus();
        if (!active) return;
        setAuthState({
          loading: false,
          needsSetup: status.needsSetup,
          authenticated: status.authenticated,
          username: status.username,
        });
        setServerError('');
        if (status.authenticated) {
          await loadAdminData();
        }
      } catch {
        if (!active) return;
        setAuthState((s) => ({ ...s, loading: false }));
        setServerError(
          'Cannot reach the backend API. Start the server with "npm run dev" or "npm run dev:server" and refresh.'
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (authState.needsSetup && authForm.password !== authForm.confirm) {
      setServerError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const result = authState.needsSetup
        ? await api.setupAdmin(authForm.username.trim(), authForm.password)
        : await api.login(authForm.username.trim(), authForm.password);
      setAuthState({
        loading: false,
        needsSetup: false,
        authenticated: true,
        username: result.username,
      });
      setAuthForm({ username: '', password: '', confirm: '' });
      await loadAdminData();
      showToast(authState.needsSetup ? 'Admin account created.' : 'Signed in.');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAuthState((s) => ({ ...s, authenticated: false, username: null }));
    setPortfolio(null);
    setEditing({ id: null, form: null });
  };

  const handleSaveSite = async (e) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      const res = await api.updateSite(siteDraft);
      setSiteDraft(res.site);
      setPortfolio((prev) => ({ ...prev, site: res.site }));
      onDataChange?.();
      showToast('Profile & theme saved.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingSite(false);
    }
  };

  const startNew = (collection) => {
    setEditing({ id: '__new__', form: { ...EMPTY_TEMPLATES[collection] } });
  };

  const startEdit = (collection, item) => {
    const form = { ...EMPTY_TEMPLATES[collection], ...item };
    if (Array.isArray(item.tags)) form.tags = item.tags.join(', ');
    if (Array.isArray(item.focusTags)) form.focusTags = item.focusTags.join(', ');
    setEditing({ id: item.id, form });
  };

  const handleSaveItem = async (e, collection) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { ...editing.form };
      const res =
        editing.id === '__new__'
          ? await api.createItem(collection, payload)
          : await api.updateItem(collection, editing.id, payload);
      setPortfolio((prev) => ({ ...prev, [collection]: res.items }));
      setEditing({ id: null, form: null });
      onDataChange?.();
      showToast(editing.id === '__new__' ? 'Item added.' : 'Item updated.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteItem = async (collection, id) => {
    if (!window.confirm('Delete this item permanently?')) return;
    setBusy(true);
    try {
      const res = await api.deleteItem(collection, id);
      setPortfolio((prev) => ({ ...prev, [collection]: res.items }));
      if (editing.id === id) setEditing({ id: null, form: null });
      onDataChange?.();
      showToast('Item deleted.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setBusy(true);
    try {
      await api.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      showToast('Admin password updated.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  // --- Loading State ---
  if (authState.loading) {
    return (
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="glass-panel rounded-2xl px-8 py-6 text-sm text-slate-300">
          Connecting to admin API...
        </div>
      </div>
    );
  }

  // --- Setup / Login Screen ---
  if (!authState.authenticated) {
    return (
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel w-full max-w-md rounded-3xl p-8 shadow-2xl"
        >
          <div className="mb-6 flex items-center justify-between">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
              <Shield className="h-5 w-5" />
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to site
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold text-white">
            {authState.needsSetup ? 'Create Admin Account' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {authState.needsSetup
              ? 'First-time setup: choose your username and a strong password (8+ characters) to protect the Leo_Ratri dashboard.'
              : 'Sign in to manage projects, writing, highlights, bio, and links.'}
          </p>

          {serverError && (
            <div className="mt-5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
              {serverError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-user" className={labelCls}>
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                required
                minLength={3}
                value={authForm.username}
                onChange={(e) => setAuthForm((f) => ({ ...f, username: e.target.value }))}
                className={inputCls}
                placeholder="leo_admin"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={labelCls}>
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                autoComplete={authState.needsSetup ? 'new-password' : 'current-password'}
                required
                minLength={authState.needsSetup ? 8 : 1}
                value={authForm.password}
                onChange={(e) => setAuthForm((f) => ({ ...f, password: e.target.value }))}
                className={inputCls}
                placeholder="••••••••"
              />
            </div>

            {authState.needsSetup && (
              <div>
                <label htmlFor="admin-pass-confirm" className={labelCls}>
                  Confirm Password
                </label>
                <input
                  id="admin-pass-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={authForm.confirm}
                  onChange={(e) => setAuthForm((f) => ({ ...f, confirm: e.target.value }))}
                  className={inputCls}
                  placeholder="••••••••"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              {authBusy
                ? 'Working...'
                : authState.needsSetup
                  ? 'Initialize Admin Panel'
                  : 'Sign In'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // --- Authenticated Dashboard ---
  const collectionItems = portfolio?.[tab] || [];

  return (
    <div className="relative z-10 min-h-screen px-4 py-8 sm:px-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed right-5 top-5 z-50 inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md ${
              toast.type === 'error'
                ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
                : 'border-accent/40 bg-[#0b1220]/95 text-white'
            }`}
          >
            <CheckCircle2
              className={`h-4 w-4 ${toast.type === 'error' ? 'text-rose-400' : 'text-accent'}`}
            />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-6xl">
        {/* Top bar */}
        <header className="glass-panel mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold text-white">
                {portfolio?.site?.brandName || 'Leo_Ratri'} Admin
              </h1>
              <p className="font-mono text-[11px] text-slate-400">
                Signed in as {authState.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-accent/40 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Navigation */}
          <aside className="glass-panel h-fit rounded-2xl p-3">
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col" aria-label="Admin sections">
              {TABS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                const count = Array.isArray(portfolio?.[item.id])
                  ? portfolio[item.id].length
                  : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setEditing({ id: null, form: null });
                    }}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-accent/15 text-accent border border-accent/35'
                        : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {count !== null && (
                      <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Editor Area */}
          <main className="glass-panel rounded-2xl p-6 sm:p-8">
            {/* PROFILE & HERO TAB */}
            {tab === 'site' && siteDraft && (
              <form onSubmit={handleSaveSite} className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Profile, Hero & Theme
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Edit your persona text, hero copy, and portfolio accent color theme without touching code.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Brand / Persona Name</label>
                    <input
                      className={inputCls}
                      value={siteDraft.brandName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, brandName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Availability Label</label>
                    <input
                      className={inputCls}
                      value={siteDraft.availabilityLabel}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, availabilityLabel: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hero Badge</label>
                    <input
                      className={inputCls}
                      value={siteDraft.heroBadge}
                      onChange={(e) => setSiteDraft({ ...siteDraft, heroBadge: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Short Tagline / Bio</label>
                    <input
                      className={inputCls}
                      value={siteDraft.tagline}
                      onChange={(e) => setSiteDraft({ ...siteDraft, tagline: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Hero Headline</label>
                  <input
                    className={inputCls}
                    value={siteDraft.heroHeadline}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroHeadline: e.target.value })}
                  />
                </div>

                <div>
                  <label className={labelCls}>Hero Subheadline</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={siteDraft.heroSubheadline}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, heroSubheadline: e.target.value })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>About Section Title</label>
                    <input
                      className={inputCls}
                      value={siteDraft.aboutTitle}
                      onChange={(e) => setSiteDraft({ ...siteDraft, aboutTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Footer Note</label>
                    <input
                      className={inputCls}
                      value={siteDraft.footerNote}
                      onChange={(e) => setSiteDraft({ ...siteDraft, footerNote: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>About Description</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={siteDraft.aboutDescription}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, aboutDescription: e.target.value })
                    }
                  />
                </div>

                {/* Live Theme Presets */}
                <div>
                  <label className={`${labelCls} inline-flex items-center gap-1.5`}>
                    <Palette className="h-3.5 w-3.5 text-accent" />
                    Color Theme Preset
                  </label>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {THEME_PRESETS.map((preset) => {
                      const active = siteDraft.themePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setSiteDraft({ ...siteDraft, themePreset: preset.id });
                            onThemePreview?.(preset.id);
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-accent bg-accent/10 text-white'
                              : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-full border border-white/20"
                            style={{
                              background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                            }}
                          />
                          <span className="text-xs font-medium">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(siteDraft.showAdminLinkInFooter)}
                    onChange={(e) =>
                      setSiteDraft({
                        ...siteDraft,
                        showAdminLinkInFooter: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-white/20 bg-black/40 accent-cyan-400"
                  />
                  Show subtle Admin link in public footer
                </label>

                <button
                  type="submit"
                  disabled={savingSite}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow-sm transition hover:brightness-110 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingSite ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}

            {/* SECURITY TAB */}
            {tab === 'security' && (
              <form onSubmit={handleChangePassword} className="max-w-md space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Change Admin Password
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Passwords are stored using salted bcrypt hashing.
                  </p>
                </div>
                <div>
                  <label className={labelCls}>Current Password</label>
                  <input
                    type="password"
                    required
                    className={inputCls}
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({ ...f, currentPassword: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>New Password (8+ chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    className={inputCls}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    className={inputCls}
                    value={pwForm.confirm}
                    onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  Update Password
                </button>
              </form>
            )}

            {/* COLLECTION CRUD TABS */}
            {['projects', 'writings', 'highlights', 'pillars', 'socialLinks'].includes(tab) && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      {TABS.find((t) => t.id === tab)?.label}
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Add, edit, or delete entries — changes persist immediately to your backend database.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startNew(tab)}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-glow-sm transition hover:brightness-110"
                  >
                    <Plus className="h-4 w-4" />
                    Add New
                  </button>
                </div>

                {/* Inline Editor Form */}
                {editing.form && (
                  <form
                    onSubmit={(e) => handleSaveItem(e, tab)}
                    className="space-y-4 rounded-2xl border border-accent/35 bg-[#07090e]/65 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {editing.id === '__new__' ? 'Create New Entry' : 'Edit Entry'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditing({ id: null, form: null })}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>

                    {tab === 'projects' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>Title *</label>
                          <input
                            required
                            className={inputCls}
                            value={editing.form.title}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, title: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Category</label>
                          <select
                            className={inputCls}
                            value={editing.form.category}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, category: e.target.value },
                              }))
                            }
                          >
                            <option value="Roblox">Roblox</option>
                            <option value="Writing">Writing</option>
                            <option value="Economics">Economics</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Status</label>
                          <input
                            className={inputCls}
                            placeholder="Active / Released / In Progress"
                            value={editing.form.status}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, status: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Year</label>
                          <input
                            className={inputCls}
                            placeholder="2026"
                            value={editing.form.year}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, year: e.target.value } }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Short Summary</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={editing.form.summary}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, summary: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Full Details (shown in modal)</label>
                          <textarea
                            rows={4}
                            className={inputCls}
                            value={editing.form.details}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, details: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Tags (comma-separated)</label>
                          <input
                            className={inputCls}
                            placeholder="Luau, Roblox Studio, Economy"
                            value={editing.form.tags}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, tags: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Primary Link URL</label>
                          <input
                            type="url"
                            className={inputCls}
                            placeholder="https://..."
                            value={editing.form.liveUrl}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, liveUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Primary Link Label</label>
                          <input
                            className={inputCls}
                            value={editing.form.liveLabel}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, liveLabel: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Secondary Link URL</label>
                          <input
                            type="url"
                            className={inputCls}
                            placeholder="https://..."
                            value={editing.form.repoUrl}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, repoUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Secondary Link Label</label>
                          <input
                            className={inputCls}
                            value={editing.form.repoLabel}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, repoLabel: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-300 sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={Boolean(editing.form.featured)}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, featured: e.target.checked },
                              }))
                            }
                          />
                          Mark as featured
                        </label>
                      </div>
                    )}

                    {tab === 'writings' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Title *</label>
                          <input
                            required
                            className={inputCls}
                            value={editing.form.title}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, title: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Category</label>
                          <select
                            className={inputCls}
                            value={editing.form.category}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, category: e.target.value },
                              }))
                            }
                          >
                            <option value="Article">Article</option>
                            <option value="Story">Story</option>
                            <option value="Note">Note</option>
                            <option value="Economics">Economics</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>Date Label</label>
                            <input
                              className={inputCls}
                              placeholder="Dec 2026"
                              value={editing.form.dateLabel}
                              onChange={(e) =>
                                setEditing((s) => ({
                                  ...s,
                                  form: { ...s.form, dateLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Read Time</label>
                            <input
                              className={inputCls}
                              placeholder="4 min read"
                              value={editing.form.readTime}
                              onChange={(e) =>
                                setEditing((s) => ({
                                  ...s,
                                  form: { ...s.form, readTime: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Excerpt</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={editing.form.excerpt}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, excerpt: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Body Content</label>
                          <textarea
                            rows={6}
                            className={inputCls}
                            value={editing.form.content}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, content: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Tags (comma-separated)</label>
                          <input
                            className={inputCls}
                            value={editing.form.tags}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, tags: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>External URL (optional)</label>
                          <input
                            type="url"
                            className={inputCls}
                            placeholder="https://..."
                            value={editing.form.externalUrl}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, externalUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-300 sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={editing.form.published !== false}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, published: e.target.checked },
                              }))
                            }
                          />
                          Published (visible on public site)
                        </label>
                      </div>
                    )}

                    {tab === 'highlights' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Title *</label>
                          <input
                            required
                            className={inputCls}
                            value={editing.form.title}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, title: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Label</label>
                          <input
                            className={inputCls}
                            placeholder="Roblox / Writing / Economics"
                            value={editing.form.label}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, label: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Date Label</label>
                          <input
                            className={inputCls}
                            placeholder="2026"
                            value={editing.form.dateLabel}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, dateLabel: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Description</label>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={editing.form.description}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, description: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}

                    {tab === 'pillars' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>Title *</label>
                          <input
                            required
                            className={inputCls}
                            value={editing.form.title}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, title: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Icon</label>
                          <select
                            className={inputCls}
                            value={editing.form.icon}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, icon: e.target.value } }))
                            }
                          >
                            <option value="gamepad">Gamepad (Roblox)</option>
                            <option value="feather">Feather (Writing)</option>
                            <option value="trending-up">Trending Up (Economics)</option>
                            <option value="layers">Layers</option>
                            <option value="code">Code</option>
                            <option value="book">Book</option>
                            <option value="sparkles">Sparkles</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Summary</label>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={editing.form.summary}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, summary: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Focus Tags (comma-separated)</label>
                          <input
                            className={inputCls}
                            value={editing.form.focusTags}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, focusTags: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}

                    {tab === 'socialLinks' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>Platform Name *</label>
                          <input
                            required
                            className={inputCls}
                            placeholder="Instagram / YouTube / Discord"
                            value={editing.form.platform}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, platform: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Handle / Display Label</label>
                          <input
                            className={inputCls}
                            value={editing.form.handle}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, handle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>URL (https://) *</label>
                          <input
                            required
                            type="url"
                            className={inputCls}
                            value={editing.form.url}
                            onChange={(e) =>
                              setEditing((s) => ({ ...s, form: { ...s.form, url: e.target.value } }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Accent Style</label>
                          <select
                            className={inputCls}
                            value={editing.form.accent}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, accent: e.target.value },
                              }))
                            }
                          >
                            <option value="instagram">Instagram</option>
                            <option value="youtube">YouTube</option>
                            <option value="discord">Discord</option>
                            <option value="cyan">Cyan</option>
                            <option value="violet">Violet</option>
                            <option value="emerald">Emerald</option>
                            <option value="amber">Amber</option>
                            <option value="neutral">Neutral</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Description</label>
                          <input
                            className={inputCls}
                            value={editing.form.description}
                            onChange={(e) =>
                              setEditing((s) => ({
                                ...s,
                                form: { ...s.form, description: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {busy ? 'Saving...' : 'Save Entry'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing({ id: null, form: null })}
                        className="rounded-xl border border-white/15 px-4 py-2.5 text-xs text-slate-300 transition hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Existing Items List */}
                {collectionItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-slate-400">
                    No entries yet. Click <span className="text-white">Add New</span> to create your first item.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {collectionItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/20"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate font-display text-base font-semibold text-white">
                              {item.title || item.platform}
                            </h3>
                            {(item.category || item.label || item.status) && (
                              <span className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                                {item.category || item.label || item.status}
                              </span>
                            )}
                            {tab === 'writings' && item.published === false && (
                              <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                                Draft
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {item.summary || item.excerpt || item.description || item.url || item.handle}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(tab, item)}
                            className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-accent/40 hover:text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(tab, item.id)}
                            aria-label="Delete item"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-slate-400 transition hover:border-rose-400/50 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

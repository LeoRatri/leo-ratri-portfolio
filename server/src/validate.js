const ALLOWED_THEME_PRESETS = new Set([
  'cyan-obsidian',
  'violet-noir',
  'emerald-slate',
  'amber-carbon',
]);

const ALLOWED_PROJECT_CATEGORIES = new Set([
  'Roblox',
  'Writing',
  'Economics',
  'Other',
]);

const ALLOWED_WRITING_CATEGORIES = new Set([
  'Article',
  'Story',
  'Note',
  'Economics',
]);

export function sanitizeString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeMultiline(value, maxLen = 20000) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export function sanitizeUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeTags(value, maxItems = 8) {
  const list = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  return list
    .map((item) => sanitizeString(String(item), 32))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function validateSite(input = {}, current = {}) {
  const themePreset = sanitizeString(input.themePreset, 40);
  return {
    brandName: sanitizeString(input.brandName, 60) || current.brandName || 'Leo_Ratri',
    tagline: sanitizeString(input.tagline, 180) || current.tagline || '',
    heroBadge: sanitizeString(input.heroBadge, 60),
    heroHeadline: sanitizeString(input.heroHeadline, 120) || current.heroHeadline || '',
    heroSubheadline: sanitizeString(input.heroSubheadline, 400),
    aboutTitle: sanitizeString(input.aboutTitle, 120) || current.aboutTitle || '',
    aboutDescription: sanitizeMultiline(input.aboutDescription, 1200),
    availabilityLabel: sanitizeString(input.availabilityLabel, 80),
    footerNote: sanitizeString(input.footerNote, 180),
    themePreset: ALLOWED_THEME_PRESETS.has(themePreset)
      ? themePreset
      : current.themePreset || 'cyan-obsidian',
    showAdminLinkInFooter:
      typeof input.showAdminLinkInFooter === 'boolean'
        ? input.showAdminLinkInFooter
        : Boolean(current.showAdminLinkInFooter),
  };
}

export function validatePillar(input = {}) {
  const title = sanitizeString(input.title, 80);
  if (!title) return { error: 'Pillar title is required.' };
  const allowedIcons = new Set(['gamepad', 'feather', 'trending-up', 'layers', 'sparkles', 'code', 'book']);
  const icon = sanitizeString(input.icon, 24);
  return {
    value: {
      icon: allowedIcons.has(icon) ? icon : 'layers',
      title,
      summary: sanitizeMultiline(input.summary, 400),
      focusTags: sanitizeTags(input.focusTags, 6),
    },
  };
}

export function validateHighlight(input = {}) {
  const title = sanitizeString(input.title, 100);
  if (!title) return { error: 'Highlight title is required.' };
  return {
    value: {
      title,
      label: sanitizeString(input.label, 40),
      description: sanitizeMultiline(input.description, 400),
      dateLabel: sanitizeString(input.dateLabel, 40),
    },
  };
}

export function validateProject(input = {}) {
  const title = sanitizeString(input.title, 100);
  if (!title) return { error: 'Project title is required.' };
  const rawCategory = sanitizeString(input.category, 30);
  const category = ALLOWED_PROJECT_CATEGORIES.has(rawCategory) ? rawCategory : 'Other';
  const rawLiveUrl = sanitizeString(input.liveUrl, 500);
  const rawRepoUrl = sanitizeString(input.repoUrl, 500);
  const liveUrl = rawLiveUrl ? sanitizeUrl(rawLiveUrl) : '';
  const repoUrl = rawRepoUrl ? sanitizeUrl(rawRepoUrl) : '';

  if (rawLiveUrl && !liveUrl) {
    return { error: 'Project link must start with https:// or http://.' };
  }
  if (rawRepoUrl && !repoUrl) {
    return { error: 'Secondary link must start with https:// or http://.' };
  }

  return {
    value: {
      title,
      category,
      status: sanitizeString(input.status, 40) || 'Active',
      year: sanitizeString(input.year, 20),
      summary: sanitizeMultiline(input.summary, 320),
      details: sanitizeMultiline(input.details, 4000),
      tags: sanitizeTags(input.tags, 8),
      liveUrl,
      liveLabel: sanitizeString(input.liveLabel, 40) || 'Open Link',
      repoUrl,
      repoLabel: sanitizeString(input.repoLabel, 40) || 'View Details',
      featured: Boolean(input.featured),
    },
  };
}

export function validateWriting(input = {}) {
  const title = sanitizeString(input.title, 140);
  if (!title) return { error: 'Title is required.' };
  const rawCategory = sanitizeString(input.category, 30);
  const category = ALLOWED_WRITING_CATEGORIES.has(rawCategory) ? rawCategory : 'Note';
  const rawExternal = sanitizeString(input.externalUrl, 500);
  const externalUrl = rawExternal ? sanitizeUrl(rawExternal) : '';
  if (rawExternal && !externalUrl) {
    return { error: 'External URL must start with https:// or http://.' };
  }

  return {
    value: {
      title,
      category,
      excerpt: sanitizeMultiline(input.excerpt, 360),
      content: sanitizeMultiline(input.content, 20000),
      dateLabel: sanitizeString(input.dateLabel, 40),
      readTime: sanitizeString(input.readTime, 30),
      tags: sanitizeTags(input.tags, 6),
      externalUrl,
      published: input.published !== false,
    },
  };
}

export function validateSocialLink(input = {}) {
  const platform = sanitizeString(input.platform, 50);
  if (!platform) return { error: 'Platform name is required.' };
  const url = sanitizeUrl(input.url);
  if (!url) {
    return { error: 'A valid http:// or https:// URL is required.' };
  }
  const allowedAccents = new Set(['instagram', 'youtube', 'discord', 'cyan', 'violet', 'emerald', 'amber', 'neutral']);
  const accent = sanitizeString(input.accent, 24).toLowerCase();
  return {
    value: {
      platform,
      handle: sanitizeString(input.handle, 80),
      url,
      description: sanitizeMultiline(input.description, 220),
      accent: allowedAccents.has(accent) ? accent : 'neutral',
    },
  };
}

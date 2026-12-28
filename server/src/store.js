import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function createId(prefix = 'item') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function getDefaultData() {
  return {
    admin: null, // Populated via one-time /admin setup or ADMIN_PASSWORD env var
    site: {
      brandName: 'Leo_Ratri',
      tagline: 'Roblox developer, small writer, and economist.',
      heroBadge: 'Work-Only Portfolio',
      heroHeadline: 'Building systems, stories, and models.',
      heroSubheadline:
        'Independent Roblox developer, small writer, and economist focused on interactive worlds, thoughtful writing, and clear analytical thinking.',
      aboutTitle: 'Three disciplines, one craft.',
      aboutDescription:
        'I work at the intersection of game development, narrative writing, and economic reasoning — shaping engaging Roblox experiences, concise pieces of writing, and structured analyses of how systems behave.',
      availabilityLabel: 'Open to work inquiries',
      footerNote: '© Leo_Ratri. Built as a work-focused portfolio.',
      themePreset: 'cyan-obsidian',
      showAdminLinkInFooter: true,
    },
    pillars: [
      {
        id: 'pillar_roblox',
        icon: 'gamepad',
        title: 'Roblox Development',
        summary:
          'Designing interactive experiences, gameplay loops, UI systems, and virtual mechanics built inside Roblox Studio.',
        focusTags: ['Roblox Studio', 'Systems', 'Gameplay', 'UI'],
      },
      {
        id: 'pillar_writing',
        icon: 'feather',
        title: 'Writing',
        summary:
          'Crafting short-form pieces, stories, concepts, and structured notes focused on clarity, voice, and pacing.',
        focusTags: ['Short Form', 'Stories', 'Notes', 'Concepts'],
      },
      {
        id: 'pillar_economics',
        icon: 'trending-up',
        title: 'Economics',
        summary:
          'Exploring incentives, markets, trade-offs, and systemic behavior across real-world and virtual economies.',
        focusTags: ['Markets', 'Incentives', 'Analysis', 'Models'],
      },
    ],
    highlights: [],
    projects: [],
    writings: [],
    socialLinks: [
      {
        id: 'social_instagram',
        platform: 'Instagram',
        handle: '@leo_ratri868914',
        url: 'https://www.instagram.com/leo_ratri868914?lqvp=MTgzY2V5aGtwbXZyMQ==',
        description: 'Visual updates, progress snapshots, and direct connection.',
        accent: 'instagram',
      },
      {
        id: 'social_youtube',
        platform: 'YouTube',
        handle: 'Leo_Ratri',
        url: 'https://www.youtube.com/channel/UC1xP5GiW9FEi_4SXAPXyARQ',
        description: 'Videos, showcases, and published channel uploads.',
        accent: 'youtube',
      },
      {
        id: 'social_discord',
        platform: 'Discord',
        handle: 'Leo_Ratri',
        url: 'https://discord.com/users/1383729676228497428',
        description: 'Direct profile link for work conversations and collaboration.',
        accent: 'discord',
      },
    ],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDB() {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial = getDefaultData();
    writeDB(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const defaults = getDefaultData();
    return {
      ...defaults,
      ...parsed,
      site: { ...defaults.site, ...(parsed.site || {}) },
      pillars: Array.isArray(parsed.pillars) ? parsed.pillars : defaults.pillars,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      writings: Array.isArray(parsed.writings) ? parsed.writings : [],
      socialLinks: Array.isArray(parsed.socialLinks)
        ? parsed.socialLinks
        : defaults.socialLinks,
    };
  } catch (err) {
    console.error('Failed to read db.json:', err);
    throw new Error('Database read error');
  }
}

export function writeDB(data) {
  ensureDataDir();
  const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

export function getPublicPayload(db) {
  return {
    site: db.site,
    pillars: db.pillars,
    highlights: db.highlights,
    projects: db.projects,
    writings: db.writings,
    socialLinks: db.socialLinks,
  };
}

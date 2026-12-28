export const THEME_PRESETS = [
  {
    id: 'cyan-obsidian',
    name: 'Cyan Obsidian',
    primary: '#22d3ee',
    secondary: '#818cf8',
  },
  {
    id: 'violet-noir',
    name: 'Violet Noir',
    primary: '#a78bfa',
    secondary: '#f472b6',
  },
  {
    id: 'emerald-slate',
    name: 'Emerald Slate',
    primary: '#34d399',
    secondary: '#38bdf8',
  },
  {
    id: 'amber-carbon',
    name: 'Amber Carbon',
    primary: '#fbbf24',
    secondary: '#fb7185',
  },
];

// Fallback baseline matches the exact identity provided by the user (zero fake data).
export const DEFAULT_PORTFOLIO = {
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

async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getPortfolio: () => request('/api/portfolio'),
  getAuthStatus: () => request('/api/auth/status'),
  setupAdmin: (username, password) =>
    request('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  getAdminPortfolio: () => request('/api/admin/portfolio'),
  updateSite: (site) =>
    request('/api/admin/site', { method: 'PUT', body: JSON.stringify(site) }),
  createItem: (collection, payload) =>
    request(`/api/admin/${collection}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateItem: (collection, id, payload) =>
    request(`/api/admin/${collection}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteItem: (collection, id) =>
    request(`/api/admin/${collection}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

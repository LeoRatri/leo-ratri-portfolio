# Leo_Ratri — Portfolio & Admin Dashboard

A modern, responsive, work-focused personal portfolio website with smooth **Framer Motion** animations, an interactive geometric canvas background, filterable project & writing showcases with modal views, and a protected **`/admin` dashboard** backed by a Node.js/Express API with persistent JSON storage.

## Stack

- **Frontend (`/client`):** React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router
- **Backend (`/server`):** Node.js, Express, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `cookie-parser`
- **Persistence:** Atomic file-backed JSON database (`server/data/db.json`) — zero native C++ build tools required, works cleanly on Windows, macOS, and Linux.

---

## Prerequisites

- **Node.js 18+** (includes `npm`). Check in your terminal:
  ```bash
  node -v
  npm -v
  ```
  If not installed, download the LTS version from [nodejs.org](https://nodejs.org/).

---

## Quick Start (Development)

Open a terminal inside `leo-ratri-portfolio/`:

1. **Install dependencies for both server and client:**
   ```bash
   npm run install:all
   ```

2. **(Optional) Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET`.
   ```bash
   cp server/.env.example server/.env
   ```
   *(On PowerShell: `Copy-Item server\.env.example server\.env`)*

   > If you leave `ADMIN_USERNAME` and `ADMIN_PASSWORD` unset, visiting `/admin` will show a clean **one-time Admin Setup** screen so you can create your credentials directly in the browser.

3. **Run both frontend and backend together:**
   ```bash
   npm run dev
   ```
   Or run them in two separate terminals:
   ```bash
   npm run dev:server   # API at http://localhost:4000
   npm run dev:client   # Frontend at http://localhost:5173
   ```

4. **Open in your browser:**
   - Public Portfolio: `http://localhost:5173`
   - Admin Dashboard: `http://localhost:5173/admin`

---

## Production Build

```bash
npm run build
npm start
```

The Express server automatically serves the built frontend from `client/dist` alongside the `/api/*` endpoints at `http://localhost:4000`.

---

## Admin Dashboard Capabilities (`/admin`)

- **Protected login** with salted `bcryptjs` password hashing and `HttpOnly` JWT session cookies.
- **Profile & Hero Settings:** Edit persona name, tagline, hero headline/subheadline, about intro, availability label, footer text, and **live accent color theme presets**.
- **Work Pillars:** Update the focus cards for Roblox development, writing, and economics.
- **Work Highlights:** Add, edit, reorder, or delete concise work highlights.
- **Projects:** Add, edit, or delete projects with category tags (`Roblox`, `Writing`, `Economics`, `Other`), status, summary, full details, tools/tags, and live/repo links.
- **Writing & Ideas:** Publish, edit, or delete articles, stories, or economic notes with rich formatted body text.
- **Social & Custom Links:** Manage Instagram, YouTube, Discord, or add extra custom links without touching any code.
- **Account Security:** Change your admin password directly from the dashboard.

---

## Folder Structure

```text
leo-ratri-portfolio/
├── package.json
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── data/              # Auto-created db.json stored here
│   └── src/
│       ├── index.js       # Express app & REST API routes
│       ├── store.js       # Atomic JSON storage & Leo_Ratri seed
│       ├── auth.js        # Password hashing & JWT cookie middleware
│       └── validate.js    # Input validation & URL sanitization
└── client/
    ├── package.json
    ├── vite.config.js     # Proxies /api to localhost:4000 in dev
    └── src/
        ├── App.jsx
        ├── index.css
        ├── lib/api.js
        ├── components/    # Hero, AboutWork, Projects, Writing, Connect, Modal, etc.
        └── pages/
            ├── PortfolioPage.jsx
            └── AdminPage.jsx
```

---

## Troubleshooting

- **Port already in use:** Change `PORT` in `server/.env` and update the proxy target in `client/vite.config.js` accordingly.
- **Reset admin password:** Stop the server, edit or remove the `admin` object inside `server/data/db.json`, and restart to trigger the one-time setup screen again.
- **Back up your data:** Copy `server/data/db.json` anywhere safe.

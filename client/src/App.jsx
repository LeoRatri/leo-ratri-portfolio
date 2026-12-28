import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api, DEFAULT_PORTFOLIO } from './lib/api.js';
import ParticleBackground from './components/ParticleBackground.jsx';
import PortfolioPage from './pages/PortfolioPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  const [data, setData] = useState(DEFAULT_PORTFOLIO);
  const [apiOnline, setApiOnline] = useState(true);

  const refreshPortfolio = useCallback(async () => {
    try {
      const payload = await api.getPortfolio();
      setData(payload);
      setApiOnline(true);
    } catch {
      // Keep default Leo_Ratri data (no fake entries) if backend isn't running yet
      setApiOnline(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const theme = data?.site?.themePreset || 'cyan-obsidian';
    document.documentElement.setAttribute('data-theme', theme);
    if (data?.site?.brandName) {
      document.title = `${data.site.brandName} — Portfolio`;
    }
  }, [data?.site?.themePreset, data?.site?.brandName]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#07090e] text-slate-100">
        {/* Global Ambient Backdrop */}
        <div className="ambient-mesh pointer-events-none fixed inset-0 z-0" />
        <div className="bg-architect-grid pointer-events-none fixed inset-0 z-0 opacity-70" />
        <ParticleBackground themePreset={data?.site?.themePreset} />

        <Routes>
          <Route path="/" element={<PortfolioPage data={data} />} />
          <Route
            path="/admin"
            element={
              <AdminPage
                apiOnline={apiOnline}
                onDataChange={refreshPortfolio}
                onThemePreview={(preset) =>
                  document.documentElement.setAttribute('data-theme', preset)
                }
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </MotionConfig>
  );
}

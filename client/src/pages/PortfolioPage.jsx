import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import AboutWork from '../components/AboutWork.jsx';
import ProjectsShowcase from '../components/ProjectsShowcase.jsx';
import WritingCorner from '../components/WritingCorner.jsx';
import ConnectHub from '../components/ConnectHub.jsx';
import Footer from '../components/Footer.jsx';

export default function PortfolioPage({ data }) {
  const { site, pillars, highlights, projects, writings, socialLinks } = data;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 min-h-screen"
    >
      <Navbar brandName={site.brandName} />
      <main>
        <Hero site={site} socialLinks={socialLinks} />
        <AboutWork site={site} pillars={pillars} highlights={highlights} />
        <ProjectsShowcase projects={projects} />
        <WritingCorner writings={writings} />
        <ConnectHub site={site} socialLinks={socialLinks} />
      </main>
      <Footer site={site} />
    </motion.div>
  );
}

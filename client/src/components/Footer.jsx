import React from 'react';
import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer({ site }) {
  return (
    <footer className="relative border-t border-white/10 px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
        <p>{site.footerNote || `© ${site.brandName}.`}</p>
        <div className="flex items-center gap-5">
          <a href="#top" className="transition hover:text-slate-200">
            Back to top
          </a>
          {site.showAdminLinkInFooter !== false && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}

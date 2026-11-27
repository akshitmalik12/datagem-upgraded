import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, MessageSquare, CreditCard, Shield, ChevronRight } from 'lucide-react';
import DataGemLogo from './DataGemLogo';
import SEO from './SEO';

export default function NotFound() {
  const quickLinks = [
    { name: 'Analytics Workspace', href: '/chat', desc: 'Query settlement ledgers & datasets', icon: MessageSquare },
    { name: 'Pricing & Plans', href: '/pricing', desc: 'Starter, Pro, and Operator tiers', icon: CreditCard },
    { name: 'Architecture & Privacy', href: '/about', desc: 'Zero-retention DuckDB compute engine', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight flex flex-col justify-between selection:bg-emerald-500 selection:text-black">
      <SEO
        title="404 — Page Not Found | DataGem"
        description="The requested page could not be found. Return to the DataGem home page or analytical workspace."
        path="/404"
        robots="noindex, follow"
      />

      {/* Header */}
      <header className="border-b border-slate-800/60 px-6 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <DataGemLogo size="sm" showWordmark={true} />
          </Link>
          <div className="text-xs text-slate-400">
            <Link to="/chat" className="text-white hover:underline font-semibold">
              Open Workspace →
            </Link>
          </div>
        </div>
      </header>

      {/* Center 404 Hero */}
      <main className="flex-1 flex items-center justify-center p-6 py-16">
        <div className="w-full max-w-2xl text-left">
          
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-8 font-normal">
            <Link to="/" className="hover:text-slate-300 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-slate-300">404 Error</span>
          </nav>

          {/* Status Label */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-400 text-xs font-mono mb-4">
            <span>HTTP Status 404</span>
          </div>

          {/* Single Clear H1 */}
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
            Page not found
          </h1>

          <p className="text-sm sm:text-base text-slate-400 font-normal leading-relaxed mb-8 max-w-xl">
            The page, analytical view, or dispute docket you requested does not exist or may have been relocated.
          </p>

          {/* Primary Action Button */}
          <div className="flex flex-wrap gap-3 mb-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-colors shadow-sm"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return to Homepage</span>
            </Link>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white font-medium text-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          </div>

          {/* Quick Helpful Destinations */}
          <div className="pt-8 border-t border-slate-800/60">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Explore Available Destinations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/80 transition-all group"
                  >
                    <Icon className="w-4 h-4 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-xs font-semibold text-white mb-1">{link.name}</div>
                    <div className="text-[11px] text-slate-400 leading-snug">{link.desc}</div>
                  </Link>
                );
              })}
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-6 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} DataGem Technologies Inc. All rights reserved.
      </footer>
    </div>
  );
}

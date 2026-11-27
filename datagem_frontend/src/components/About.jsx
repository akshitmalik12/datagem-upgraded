import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Database, 
  Receipt, 
  AlertTriangle, 
  Sliders, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Cpu,
  ChevronRight
} from 'lucide-react';
import SEO from './SEO';
import DataGemLogo from './DataGemLogo';

export default function About() {
  const architectures = [
    {
      title: "Vectorized In-Memory DuckDB Engine",
      badge: "Sub-50ms Execution",
      desc: "Unlike standard AI wrappers that pass entire database tables over cloud LLM endpoints, DataGem processes store transactions directly inside an in-memory DuckDB columnar engine. Analytical queries, aggregations, and dimensional grouping execute locally in ~42 milliseconds with mathematical accuracy."
    },
    {
      title: "Automated Marketplace Dispute Generator",
      badge: "Verified Cash Claims",
      desc: "Carriers and e-commerce platforms systematically miscalculate volumetric weights, pick-and-pack rates, and customer return shipping penalties. DataGem cross-references each order ID against your master catalog specifications, quantifies the exact financial loss, and generates dispute packets formatted to statutory marketplace standards."
    },
    {
      title: "Contribution Margin (CM3) Reconciliation",
      badge: "Net Bankable Profit",
      desc: "High top-line GMV frequently masks negative SKU-level unit economics. DataGem consolidates cost of goods sold (COGS), platform commissions, reverse logistics surcharges, and payment gateway splits to isolate true net bankable profit across your catalog."
    },
    {
      title: "Dynamic Price Elasticity Simulation",
      badge: "Demand Modeling",
      desc: "Using empirical demand curves and historical order response, DataGem models the trade-off between price changes and unit volume. Operators can simulate price adjustments to identify the price point where net contribution profit is maximized."
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight selection:bg-emerald-500 selection:text-black">
      <SEO
        title="About DataGem | Vectorized DuckDB Architecture & Profit Engine"
        description="Learn why DataGem is not another AI wrapper. Discover how our zero-token in-memory DuckDB engine and autonomous clawback algorithms recover marketplace profits."
        path="/about"
        keywords="DataGem architecture, in-memory DuckDB, zero-token OLAP, marketplace clawback algorithms, ecommerce profit reconciliation"
        schema={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              "@id": "https://www.datagem.app/about#webpage",
              "name": "About DataGem Architecture & Technology",
              "url": "https://www.datagem.app/about",
              "description": "Technical architecture overview of the DataGem zero-token in-memory OLAP reconciliation engine."
            },
            {
              "@type": "Corporation",
              "@id": "https://www.datagem.app/#corporation",
              "name": "DataGem Technologies Inc.",
              "url": "https://www.datagem.app/",
              "logo": "https://www.datagem.app/og-image.png"
            },
            {
              "@type": "BreadcrumbList",
              "itemListElement": [
                {
                  "@type": "ListItem",
                  "position": 1,
                  "name": "Home",
                  "item": "https://www.datagem.app/"
                },
                {
                  "@type": "ListItem",
                  "position": 2,
                  "name": "Architecture",
                  "item": "https://www.datagem.app/about"
                }
              ]
            }
          ]
        }}
      />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-[#0A0D14]/90 backdrop-blur-md border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <DataGemLogo size="md" showWordmark={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/about" className="text-white font-semibold">Architecture</Link>
            <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link to="/audit/amazon-fba-fee-leakage" className="hover:text-white transition-colors">FBA Audit</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2">
              Sign In
            </Link>
            <Link to="/signup" className="px-5 py-2.5 bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs rounded-xl transition-all shadow-sm">
              Start Free Audit
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 py-16 sm:py-24 space-y-16">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-normal">
          <Link to="/" className="hover:text-slate-300 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-slate-300">Architecture</span>
        </nav>

        {/* Header Section */}
        <section className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-300 text-xs font-medium">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>Architecture &amp; Data Integrity</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]">
            Engineered for deterministic precision, not probabilistic guessing.
          </h1>

          <p className="text-lg text-slate-400 leading-relaxed font-normal max-w-3xl">
            Generic AI wrappers route transactional data through remote language models that approximate numbers and fail at scale. DataGem combines high-performance columnar C++ compute with automated dispute workflows to guarantee exact ledger reconciliation.
          </p>
        </section>

        {/* Technical Architecture Pillars */}
        <section className="space-y-8" aria-label="Core Architectural Pillars">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Core Architectural Principles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {architectures.map((arch, idx) => (
              <div 
                key={idx} 
                className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 transition-colors space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">0{idx + 1}</span>
                  <span className="text-xs font-medium text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    {arch.badge}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-white tracking-tight">
                  {arch.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed font-normal">
                  {arch.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Tenant Isolation */}
        <section className="p-8 sm:p-10 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Enterprise Zero-Retention Security</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Your proprietary store data never trains public models.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed font-normal">
            Every transaction, settlement ledger, and master catalog document uploaded to DataGem is isolated inside dedicated memory workspaces. Our infrastructure operates on a zero-retention policy with strict row-level security and SOC-2 compliant encryption in transit and at rest.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-sm">
            <div className="space-y-1">
              <div className="font-semibold text-white">In-Memory Sandbox</div>
              <div className="text-xs text-slate-400">Ephemeral execution with instant memory collection</div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-white">Row-Level Security</div>
              <div className="text-xs text-slate-400">Cryptographically separated tenant databases</div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-white">HttpOnly Cookies</div>
              <div className="text-xs text-slate-400">Zero credentials in local browser storage</div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="p-10 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Ready to audit your store settlement reports?
            </h2>
            <p className="text-sm text-slate-400">
              Upload your latest report to view overcharges and contribution margin metrics.
            </p>
          </div>
          <Link
            to="/signup"
            className="px-8 py-3.5 bg-white text-slate-950 hover:bg-slate-100 font-semibold text-sm rounded-xl transition-all shadow-sm text-center shrink-0"
          >
            Start Free Audit
          </Link>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-12 px-6 sm:px-8 max-w-7xl mx-auto text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>© 2026 DataGem Inc. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/" className="hover:text-slate-400">Home</Link>
          <Link to="/pricing" className="hover:text-slate-400">Pricing</Link>
          <Link to="/audit/amazon-fba-fee-leakage" className="hover:text-slate-400">FBA Audit</Link>
        </div>
      </footer>
    </div>
  );
}
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DataGemLogo from './DataGemLogo';
import SEO from './SEO';
import { 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  TrendingUp, 
  Layers,
  Database,
  Search,
  ExternalLink
} from 'lucide-react';

export default function Landing() {
  const kpis = [
    { label: "Dispute Acceptance Rate", value: "94.2%", desc: "Verified Amazon & Flipkart claims" },
    { label: "Average Recovery per Store", value: "₹1,84,500", desc: "Found in first 30 days of audit" },
    { label: "Query Execution Speed", value: "28ms", desc: "In-memory DuckDB vectorized engine" },
    { label: "Arithmetic Accuracy", value: "100%", desc: "Deterministic zero-token calculations" },
  ];

  const capabilities = [
    {
      title: "Volumetric Overcharge Detection",
      subtitle: "Carrier & FBA Auditing",
      description: "Marketplaces routinely mismeasure packaged dimensions, bumping SKUs into higher freight slabs. DataGem compares your catalog master dimensions against billed shipping rates on every order ID to isolate overcharges.",
      image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
      imageAlt: "Modern automated fulfillment and logistics distribution facility",
      highlights: [
        "Identifies dimensional weight jumps per SKU",
        "Calculates cumulative losses across historical settlement cycles",
        "Tracks carrier shipping fee discrepancies"
      ]
    },
    {
      title: "True Contribution Margin (CM3)",
      subtitle: "Hidden Bleeder Identification",
      description: "High gross marketplace sales frequently mask net cash losses. DataGem factors in COGS, commissions, customer return freight penalties, and gateway fees to reveal which products genuinely deposit money into your account.",
      image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
      imageAlt: "Executive team reviewing financial analytics and contribution margin",
      highlights: [
        "Deducts return freight and handling fees per order",
        "Ranks catalog by net bankable profit, not just GMV",
        "Detects high-return SKUs eroding bottom-line margins"
      ]
    },
    {
      title: "Statutory Dispute Docket Generation",
      subtitle: "1-Click Claim Packets",
      description: "Filing seller claims manually takes hours of spreadsheet formatting. DataGem generates complete, policy-cited claim packages structured to exact Amazon Seller Central and Flipkart SPF requirements.",
      image: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80",
      imageAlt: "Organized inventory management and logistics storage",
      highlights: [
        "Pre-formatted with ASINs, Order IDs, and proof weights",
        "Includes statutory policy clauses for rapid approval",
        "Ready to paste directly into Seller Support cases"
      ]
    }
  ];

  const planHighlights = [
    { feature: "Natural Language SQL Queries", starter: "15 / day", pro: "150 / day", operator: "Unlimited" },
    { feature: "Automated Dispute Packet Generator", starter: "Preview only", pro: "3 claims / month", operator: "Unlimited claims" },
    { feature: "Contribution Margin (CM3) Audit", starter: "Gross margin only", pro: "Full net CM3 ledger", operator: "Multi-store consolidation" },
    { feature: "Marketplace Settlement Ingestion", starter: "CSV uploads (10MB)", pro: "CSV & Sheets (100MB)", operator: "Live API connectors" },
    { feature: "Executive Watchdog Sentinel", starter: "—", pro: "Mon & Thu 8:00 AM", operator: "Custom daily schedules" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight selection:bg-emerald-500 selection:text-black">
      <SEO
        title="DataGem | Automated Marketplace Settlement Audit & Margin Intelligence"
        description="Audit Amazon and Flipkart seller settlements, stop volumetric freight overcharges, and track true contribution margins with zero-token in-memory DuckDB analytics."
        path="/"
        keywords="Amazon FBA audit, Flipkart settlement reconciliation, marketplace fee leakage, price elasticity, DuckDB OLAP, ecommerce profit recovery"
        schema={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://www.datagem.app/#organization",
              "name": "DataGem",
              "legalName": "DataGem Technologies Inc.",
              "url": "https://www.datagem.app/",
              "logo": "https://www.datagem.app/og-image.png",
              "sameAs": [
                "https://twitter.com/datagem_app",
                "https://github.com/akshitmalik12/datagem-upgraded"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "Customer Support",
                "email": "support@datagem.app"
              }
            },
            {
              "@type": "LocalBusiness",
              "@id": "https://www.datagem.app/#localbusiness",
              "name": "DataGem Headquarters",
              "description": "Provider of automated e-commerce reconciliation, Amazon & Flipkart dispute generation, and in-memory DuckDB analytics.",
              "url": "https://www.datagem.app/",
              "priceRange": "$0 - $299",
              "telephone": "+1-800-555-DATA",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "US"
              }
            },
            {
              "@type": "WebSite",
              "@id": "https://www.datagem.app/#website",
              "url": "https://www.datagem.app/",
              "name": "DataGem Decision Platform",
              "publisher": {
                "@id": "https://www.datagem.app/#organization"
              }
            },
            {
              "@type": "WebApplication",
              "@id": "https://www.datagem.app/#webapp",
              "name": "DataGem Decision Platform",
              "url": "https://www.datagem.app/",
              "applicationCategory": "BusinessApplication",
              "operatingSystem": "All modern web browsers",
              "description": "Automated settlement audit, fee leakage recovery, and contribution margin intelligence for high-volume merchants."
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
            <a href="#capabilities" className="hover:text-white transition-colors">
              Capabilities
            </a>
            <a href="#evidence" className="hover:text-white transition-colors">
              Case Study
            </a>
            <Link to="/about" className="hover:text-white transition-colors">
              Architecture
            </Link>
            <Link to="/pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link 
              to="/signup" 
              className="px-5 py-2.5 bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs rounded-xl transition-all shadow-sm"
            >
              Start Free Audit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-24 sm:pt-28 sm:pb-32 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Value Proposition & High-Contrast CTA */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-300 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verified Settlement Recovery for Amazon &amp; Flipkart</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
              Recover lost profits from marketplace fee overcharges.
            </h1>

            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl font-normal">
              DataGem audits your seller settlement reports against master catalog specifications to isolate volumetric freight leaks, calculate true contribution margins, and generate dispute dockets in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                to="/signup"
                className="px-8 py-3.5 bg-white text-slate-950 hover:bg-slate-100 text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Launch Free Audit</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/chat"
                className="px-8 py-3.5 bg-slate-900 text-slate-200 border border-slate-700/80 hover:bg-slate-800 hover:border-slate-600 hover:text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center"
              >
                Open Demo Workspace
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero recurring token fees</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>SOC-2 compliant data isolation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Deterministic DuckDB analytics</span>
              </div>
            </div>
          </div>

          {/* Right Column: Real Business Visual & Live Recovery Docket Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900/40">
              <img 
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80" 
                alt="Automated logistics and distribution operations facility" 
                className="w-full aspect-[16/10] object-cover"
                loading="eager"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-[#0A0D14]/40 to-transparent" />
              
              {/* Overlayed Concrete Audit Result */}
              <div className="absolute bottom-4 left-4 right-4 p-5 rounded-xl bg-slate-900/95 border border-slate-700/80 backdrop-blur-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Amazon FBA Overcharge Audit
                  </span>
                  <span className="text-xs font-bold text-emerald-400">
                    ₹42,500 Recoverable
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-normal mb-3">
                  SKU <span className="font-mono text-slate-200">ELEC-W-EARBUDS</span> billed at 1,250g weight slab vs verified 380g master catalog weight across 340 orders.
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  <span>Dispute Docket: #CLM-2026-981</span>
                  <span className="text-emerald-400 font-medium">Status: Ready to file</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* KPI Proof Ribbon */}
      <section className="py-16 border-y border-slate-800/60 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {kpis.map((kpi, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {kpi.value}
                </div>
                <div className="text-sm font-semibold text-slate-200">
                  {kpi.label}
                </div>
                <div className="text-xs text-slate-400">
                  {kpi.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities Section */}
      <section id="capabilities" className="py-24 sm:py-32 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Platform Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Designed for the operational complexity of multi-channel commerce.
          </h2>
          <p className="text-base text-slate-400 leading-relaxed font-normal">
            Every marketplace writes reports in proprietary formats with fragmented fee structures. DataGem normalizes all settlement statements into one deterministic ledger to protect your net cash.
          </p>
        </div>

        <div className="space-y-20">
          {capabilities.map((cap, idx) => (
            <div 
              key={idx} 
              className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center ${
                idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              {/* Text Side */}
              <div className={`lg:col-span-6 space-y-6 ${idx % 2 === 1 ? 'lg:order-2' : 'lg:order-1'}`}>
                <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {cap.subtitle}
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  {cap.title}
                </h3>
                <p className="text-base text-slate-400 leading-relaxed font-normal">
                  {cap.description}
                </p>
                <ul className="space-y-3 pt-2">
                  {cap.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Real Photography Side (Consistent 16:9 Dimensions) */}
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : 'lg:order-2'}`}>
                <div className="rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900/40">
                  <img 
                    src={cap.image} 
                    alt={cap.imageAlt} 
                    className="w-full aspect-[16/9] object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Case Study Evidence Section */}
      <section id="evidence" className="py-24 border-t border-slate-800/60 bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="p-8 sm:p-12 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Merchant Case Study
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  How Aura Electronics reclaimed ₹1,86,400 across 3 settlement cycles.
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed font-normal">
                  Aura sells consumer electronics on Amazon India and Flipkart. By auditing their historical settlement reports against catalog weights, DataGem identified 3 recurring dimensional overcharges and 48 customer returns where logistics penalties were charged twice.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-left">
                  <div>
                    <div className="text-xl font-bold text-white">₹1,86,400</div>
                    <div className="text-xs text-slate-400">Total Refund Recovered</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-white">96.8%</div>
                    <div className="text-xs text-slate-400">Claim Success Rate</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-white">45 min</div>
                    <div className="text-xs text-slate-400">Audit Completion Time</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-xl overflow-hidden border border-slate-800">
                  <img 
                    src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80" 
                    alt="Operations and financial leadership review" 
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="py-24 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl mb-12 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Transparent Pricing
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Compare platform tiers and recovery tools.
          </h2>
          <p className="text-sm text-slate-400">
            Start free with small datasets or unlock unlimited reconciliation claims on Pro.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/30">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-xs font-medium text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Capability</th>
                  <th className="px-6 py-4">Starter (₹0)</th>
                  <th className="px-6 py-4 text-white">Pro (₹2,499/mo)</th>
                  <th className="px-6 py-4 text-emerald-400">Operator (₹7,999/mo)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {planHighlights.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{row.feature}</td>
                    <td className="px-6 py-4 text-slate-400">{row.starter}</td>
                    <td className="px-6 py-4 text-slate-200 font-medium">{row.pro}</td>
                    <td className="px-6 py-4 text-emerald-400 font-semibold">{row.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Link 
            to="/pricing" 
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
          >
            <span>View detailed feature matrix &amp; yearly discounts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* High-Contrast Final CTA */}
      <section className="py-20 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="p-10 sm:p-14 rounded-2xl bg-slate-900 border border-slate-800 text-left flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Start your automated settlement audit today.
            </h2>
            <p className="text-base text-slate-400 leading-relaxed font-normal">
              Drop your latest Amazon or Flipkart settlement file into DataGem to identify freight leaks, verify return penalties, and view true SKU profitability.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Link
              to="/signup"
              className="px-8 py-3.5 bg-white text-slate-950 hover:bg-slate-100 font-semibold text-sm rounded-xl transition-all shadow-sm text-center"
            >
              Start Free Audit
            </Link>
            <Link
              to="/pricing"
              className="px-8 py-3.5 bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white font-semibold text-sm rounded-xl transition-all text-center"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-16 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800/60 text-sm">
          <div className="space-y-4">
            <DataGemLogo size="sm" showWordmark={true} />
            <p className="text-slate-400 text-xs leading-relaxed font-normal">
              Autonomous fee reconciliation, dimensional weight verification, and SKU contribution margin intelligence for high-volume merchants.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Auditing Tools</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/audit/amazon-fba-fee-leakage" className="hover:text-white transition-colors">
                  Amazon FBA Fee Leakage Audit
                </Link>
              </li>
              <li>
                <Link to="/audit/flipkart-return-penalty-calculator" className="hover:text-white transition-colors">
                  Flipkart Return Penalty Audit
                </Link>
              </li>
              <li>
                <Link to="/tools/ecommerce-price-elasticity-simulator" className="hover:text-white transition-colors">
                  Price Elasticity Simulator
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Platform</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">Technology &amp; Security</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Subscription Tiers</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link to="/signup" className="hover:text-white transition-colors">Create Account</Link></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Architecture &amp; Security</h4>
            <p className="text-slate-400 text-xs leading-relaxed font-normal">
              Zero-token in-memory DuckDB analytics. Strict row-level tenant isolation with SOC-2 compliant encrypted enclaves.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© 2026 DataGem Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/pricing" className="hover:text-slate-400">Pricing</Link>
            <Link to="/about" className="hover:text-slate-400">Security</Link>
            <Link to="/audit/amazon-fba-fee-leakage" className="hover:text-slate-400">FBA Audit</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import CheckoutModal from './CheckoutModal';
import SEO from './SEO';
import DataGemLogo from './DataGemLogo';

export default function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [billingPeriod, setBillingPeriod] = useState('monthly'); // 'monthly' | 'yearly'
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null);

  const plans = [
    {
      id: "starter",
      name: "Starter Analyst",
      badge: "Free Tier",
      price_monthly_inr: "₹0",
      price_monthly_usd: "$0",
      price_yearly_inr: "₹0",
      price_yearly_usd: "$0",
      description: "For individual founders and operators exploring settlement audit data.",
      features: [
        "15 Natural Language queries / day",
        "CSV & Excel upload support (up to 10MB)",
        "Instant Plotly interactive charts",
        "Standard execution sandbox",
        "Community support"
      ],
      cta: "Get Started Free",
      popular: false
    },
    {
      id: "pro",
      name: "Pro Growth",
      badge: "Growing Merchants",
      price_monthly_inr: "₹2,499",
      price_monthly_usd: "$29",
      price_yearly_inr: "₹1,999",
      price_yearly_usd: "$24",
      description: "For growing merchants needing automated dispute filing and daily auditing.",
      features: [
        "150 DuckDB OLAP queries / day",
        "100MB dataset file uploads",
        "Bi-weekly Watchdog Sentinel (Mon & Thu 8:00 AM alerts)",
        "Google Sheets & CSV live synchronization",
        "3 1-Click Amazon/Flipkart Dispute Filings / mo",
        "Full Dynamic CM3 & Hidden Bleeder Ledger",
        "Email support (24h SLA)"
      ],
      cta: "Start 14-Day Pro Pilot",
      popular: false
    },
    {
      id: "operator",
      name: "Autonomous Operator",
      badge: "Most Popular",
      price_monthly_inr: "₹7,999",
      price_monthly_usd: "$99",
      price_yearly_inr: "₹6,499",
      price_yearly_usd: "$79",
      description: "Hands-free continuous intelligence, custom scheduled briefings, and unlimited dispute recovery.",
      features: [
        "Everything in Pro Growth with Unlimited queries",
        "Full Custom Watchdog Sentinel (Custom days, hours & daily alerts)",
        "Unlimited 1-Click Amazon/Flipkart Dispute Claims & PDF export",
        "Live Marketplace Connectors (Amazon SP-API, Flipkart & Shopify)",
        "Price Elasticity & Cash Contribution Simulator",
        "500MB dataset vault storage with Snappy Parquet",
        "Priority WhatsApp & Founder Support (3 Team Seats)"
      ],
      cta: "Deploy Autonomous Engine",
      popular: true
    },
    {
      id: "enterprise",
      name: "Enterprise Scale",
      badge: "Multi-Brand Scale",
      price_monthly_inr: "₹24,999",
      price_monthly_usd: "$299",
      price_yearly_inr: "₹19,999",
      price_yearly_usd: "$249",
      description: "For multi-brand aggregators, large catalogs, and data engineering teams.",
      features: [
        "Everything in Autonomous Operator",
        "5GB+ out-of-core Parquet & DuckDB processing",
        "Postgres, Snowflake, BigQuery & Supabase direct sync",
        "Custom Dedicated Sandbox Cluster compute",
        "Multi-user Workspaces & Role-Based Access Control (RBAC)",
        "Audit Trail Compliance Logging & SLA Guarantee",
        "Dedicated Solutions Engineer & Custom Normalizer"
      ],
      cta: "Contact Enterprise Sales",
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight selection:bg-emerald-500 selection:text-black">
      <SEO
        title="DataGem Pricing & Plans | Starter, Pro Growth & Enterprise Tiers"
        description="Choose the right continuous intelligence plan for your store. Recover Amazon and Flipkart fee overcharges, simulate price elasticity, and automate Monday morning watchdog briefings."
        path="/pricing"
        keywords="DataGem pricing, ecommerce audit pricing, Amazon reimbursement tool price, DuckDB OLAP plans"
        schema={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "PricingPage",
              "@id": "https://www.datagem.app/pricing#webpage",
              "name": "DataGem Pricing & ROI Value Ladder",
              "url": "https://www.datagem.app/pricing",
              "description": "Flexible plans starting at $0 for individual founders up to Enterprise Scale."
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
                  "name": "Pricing",
                  "item": "https://www.datagem.app/pricing"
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
            <Link to="/about" className="hover:text-white transition-colors">Architecture</Link>
            <Link to="/pricing" className="text-white font-semibold">Pricing</Link>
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-24 space-y-12">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-normal">
          <Link to="/" className="hover:text-slate-300 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-slate-300">Pricing</span>
        </nav>

        {/* Header & Plan Toggles */}
        <section className="space-y-6 max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Transparent Pricing
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
            Predictable plans designed to pay for themselves.
          </h1>
          <p className="text-base text-slate-400 leading-relaxed font-normal">
            Automate marketplace settlement audits, reclaim carrier overcharges, and track unit margins across every channel.
          </p>

          {/* Currency and Billing Controls */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-xs">
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
                  billingPeriod === 'monthly' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Monthly billing
              </button>
              <button
                onClick={() => setBillingPeriod('yearly')}
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                  billingPeriod === 'yearly' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Yearly billing</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">20% off</span>
              </button>
            </div>

            <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-xs">
              <button
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  currency === 'INR' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                ₹ INR
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  currency === 'USD' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </section>

        {/* 4-Tier Plan Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {plans.map((p) => {
            const displayPrice = currency === 'INR' 
              ? (billingPeriod === 'yearly' ? p.price_yearly_inr : p.price_monthly_inr)
              : (billingPeriod === 'yearly' ? p.price_yearly_usd : p.price_monthly_usd);

            return (
              <div
                key={p.id}
                className={`p-8 rounded-2xl flex flex-col justify-between transition-all ${
                  p.popular
                    ? 'bg-slate-900 border-2 border-emerald-500/80 shadow-md'
                    : 'bg-slate-900/40 border border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {p.name}
                    </span>
                    {p.popular && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {p.badge}
                      </span>
                    )}
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-white tracking-tight">
                        {displayPrice}
                      </span>
                      <span className="text-xs text-slate-400">/ month</span>
                    </div>
                    {billingPeriod === 'yearly' && p.id !== 'starter' && (
                      <div className="text-xs text-emerald-400 mt-1">
                        Billed annually (save 20%)
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-normal mb-6 min-h-[40px]">
                    {p.description}
                  </p>

                  <div className="space-y-3 pt-6 border-t border-slate-800 mb-8">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Includes:
                    </div>
                    {p.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  {p.id === 'starter' ? (
                    <Link
                      to={user ? "/chat" : "/signup"}
                      className="w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                    >
                      <span>{p.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (user) {
                          setSelectedPlanForCheckout(p);
                        } else {
                          navigate(`/signup?plan=${p.id}`);
                        }
                      }}
                      className={`w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                        p.popular
                          ? 'bg-white text-slate-950 hover:bg-slate-100 shadow-sm'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                      }`}
                    >
                      <span>{p.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Security & Infrastructure Guarantee */}
        <section className="p-8 sm:p-10 rounded-2xl bg-slate-900/40 border border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Enterprise Security &amp; Compliance</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed font-normal max-w-3xl">
            All DataGem plans include in-memory zero-retention processing, TLS encryption, strict row-level security, and rate-limiting defense against brute-force attacks.
          </p>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-12 px-6 sm:px-8 max-w-7xl mx-auto text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>© 2026 DataGem Inc. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/" className="hover:text-slate-400">Home</Link>
          <Link to="/about" className="hover:text-slate-400">Architecture</Link>
          <Link to="/audit/amazon-fba-fee-leakage" className="hover:text-slate-400">FBA Audit</Link>
        </div>
      </footer>

      <CheckoutModal
        isOpen={!!selectedPlanForCheckout}
        onClose={() => setSelectedPlanForCheckout(null)}
        selectedPlan={selectedPlanForCheckout}
        onUpgradeSuccess={() => {
          navigate('/chat');
        }}
      />
    </div>
  );
}
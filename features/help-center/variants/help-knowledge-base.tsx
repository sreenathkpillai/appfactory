"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  RocketLaunch,
  CreditCard,
  Code,
  Wrench,
  Plugs,
  ShieldCheck,
  CaretRight,
  Clock,
  ThumbsUp,
  ArrowLeft,
  Eye,
  BookOpen,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Article {
  id: string;
  title: string;
  excerpt: string;
  readTime: string;
  helpfulCount: number;
  views: number;
}

interface Category {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  articleCount: number;
  articles: Article[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(12px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const CATEGORIES: Category[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Quick setup guides and first steps to get your account running.",
    icon: RocketLaunch,
    articleCount: 12,
    articles: [
      { id: "gs-1", title: "Creating your first project", excerpt: "Walk through creating, configuring, and launching your first project in under five minutes.", readTime: "3 min", helpfulCount: 142, views: 3820 },
      { id: "gs-2", title: "Inviting team members", excerpt: "Add collaborators, set roles, and manage permissions for your workspace.", readTime: "2 min", helpfulCount: 98, views: 2450 },
      { id: "gs-3", title: "Understanding the dashboard", excerpt: "A guided tour of every section in your main dashboard and what each metric means.", readTime: "5 min", helpfulCount: 76, views: 1980 },
      { id: "gs-4", title: "Setting up notifications", excerpt: "Configure email, Slack, and in-app notifications so you never miss an update.", readTime: "2 min", helpfulCount: 54, views: 1340 },
    ],
  },
  {
    id: "account-billing",
    title: "Account & Billing",
    description: "Manage subscriptions, invoices, payment methods, and account settings.",
    icon: CreditCard,
    articleCount: 9,
    articles: [
      { id: "ab-1", title: "Upgrading your plan", excerpt: "Compare plan tiers and upgrade in a few clicks with prorated billing.", readTime: "3 min", helpfulCount: 87, views: 2110 },
      { id: "ab-2", title: "Downloading invoices", excerpt: "Access and export PDF invoices for any billing period from your account.", readTime: "1 min", helpfulCount: 63, views: 1780 },
      { id: "ab-3", title: "Updating payment method", excerpt: "Swap credit cards, connect bank accounts, or add backup payment methods.", readTime: "2 min", helpfulCount: 45, views: 920 },
    ],
  },
  {
    id: "api-reference",
    title: "API Reference",
    description: "Endpoints, authentication, rate limits, and code examples for developers.",
    icon: Code,
    articleCount: 15,
    articles: [
      { id: "api-1", title: "Authentication & API keys", excerpt: "Generate keys, rotate secrets, and authenticate requests with Bearer tokens.", readTime: "4 min", helpfulCount: 201, views: 5430 },
      { id: "api-2", title: "Rate limits and quotas", excerpt: "Understand per-endpoint rate limits, burst allowances, and how to handle 429 responses.", readTime: "3 min", helpfulCount: 134, views: 3670 },
      { id: "api-3", title: "Webhook configuration", excerpt: "Register endpoints, verify signatures, and handle retry logic for incoming webhooks.", readTime: "5 min", helpfulCount: 112, views: 2980 },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    description: "Diagnose common errors, resolve sync issues, and recover data.",
    icon: Wrench,
    articleCount: 11,
    articles: [
      { id: "ts-1", title: "Fixing sync conflicts", excerpt: "Resolve merge conflicts when two team members edit the same resource simultaneously.", readTime: "4 min", helpfulCount: 167, views: 4210 },
      { id: "ts-2", title: "Connection timeout errors", excerpt: "Diagnose and resolve timeout issues caused by network configuration or firewall rules.", readTime: "3 min", helpfulCount: 89, views: 2340 },
      { id: "ts-3", title: "Data export failures", excerpt: "Troubleshoot failed CSV and JSON exports including encoding and size limit issues.", readTime: "3 min", helpfulCount: 56, views: 1120 },
    ],
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Connect with Slack, GitHub, Jira, Zapier, and 50+ other tools.",
    icon: Plugs,
    articleCount: 18,
    articles: [
      { id: "int-1", title: "Slack integration setup", excerpt: "Connect your workspace to Slack for real-time notifications and slash commands.", readTime: "3 min", helpfulCount: 156, views: 3890 },
      { id: "int-2", title: "GitHub commit linking", excerpt: "Automatically link commits and PRs to tasks using branch naming conventions.", readTime: "4 min", helpfulCount: 123, views: 2760 },
      { id: "int-3", title: "Zapier automation recipes", excerpt: "Popular Zap templates for automating repetitive workflows between your tools.", readTime: "5 min", helpfulCount: 78, views: 1540 },
    ],
  },
  {
    id: "security",
    title: "Security",
    description: "SSO configuration, 2FA setup, audit logs, and compliance documentation.",
    icon: ShieldCheck,
    articleCount: 8,
    articles: [
      { id: "sec-1", title: "Enabling two-factor authentication", excerpt: "Set up TOTP-based 2FA using authenticator apps for all team members.", readTime: "2 min", helpfulCount: 198, views: 4560 },
      { id: "sec-2", title: "SSO with SAML 2.0", excerpt: "Configure single sign-on with Okta, Azure AD, or any SAML 2.0 identity provider.", readTime: "6 min", helpfulCount: 145, views: 3210 },
      { id: "sec-3", title: "Understanding audit logs", excerpt: "Track every action across your organization with tamper-proof audit trail entries.", readTime: "3 min", helpfulCount: 87, views: 1890 },
    ],
  },
];

const POPULAR_ARTICLES = [
  { title: "Authentication & API keys", views: 5430, categoryId: "api-reference" },
  { title: "Enabling two-factor authentication", views: 4560, categoryId: "security" },
  { title: "Fixing sync conflicts", views: 4210, categoryId: "troubleshooting" },
  { title: "Slack integration setup", views: 3890, categoryId: "integrations" },
  { title: "Creating your first project", views: 3820, categoryId: "getting-started" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function HelpKnowledgeBase() {
  const [search, setSearch] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);

  const filtered = search.trim()
    ? CATEGORIES.filter(
        (c) =>
          c.title.toLowerCase().includes(search.toLowerCase()) ||
          c.articles.some((a) => a.title.toLowerCase().includes(search.toLowerCase()))
      )
    : CATEGORIES;

  const activeCat = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Hero search */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-950 px-6 py-16 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.1),transparent_70%)]" />
        <div className="relative mx-auto max-w-2xl">
          <BookOpen weight="duotone" className="mx-auto mb-4 h-10 w-10 text-primary-200" />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How can we help?
          </h1>
          <p className="mt-2 text-primary-200">
            Search our knowledge base or browse categories below
          </p>
          <div
            className={cn(
              "mx-auto mt-8 flex max-w-xl items-center gap-3 rounded-2xl px-5 py-3",
              "bg-white/15 backdrop-blur-xl ring-1 ring-white/20",
              "focus-within:bg-white/25 focus-within:ring-white/40",
              "transition-all duration-300"
            )}
            style={{ transition: `all 0.4s ${SPRING}` }}
          >
            <MagnifyingGlass className="h-5 w-5 shrink-0 text-primary-200" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveCategory(null);
              }}
              placeholder="Search articles, guides, and more..."
              aria-label="Search knowledge base"
              className="w-full bg-transparent text-white placeholder-primary-300 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Breadcrumb when viewing a category */}
        {activeCat && (
          <nav className="mb-6 flex items-center gap-2 text-sm text-secondary-500 dark:text-secondary-400">
            <button
              onClick={() => setActiveCategory(null)}
              className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Categories
            </button>
            <CaretRight className="h-3 w-3" />
            <span className="font-medium text-secondary-900 dark:text-secondary-100">{activeCat.title}</span>
          </nav>
        )}

        {/* Category grid or article list */}
        {!activeCat ? (
          <>
            <h2 className="mb-6 text-lg font-semibold text-secondary-900 dark:text-secondary-100">
              Browse by Category
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setSearch("");
                    }}
                    className={cn(
                      "group flex flex-col items-start gap-3 rounded-2xl p-6 text-left",
                      "bg-white dark:bg-secondary-900",
                      "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40",
                      "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
                      "hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/20",
                      "hover:-translate-y-0.5 active:scale-[0.98]",
                      "transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    )}
                    style={{
                      animation: `staggerIn 0.5s ${SPRING} ${i * 60}ms both`,
                    }}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/50">
                      <Icon weight="duotone" className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {cat.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-secondary-500 dark:text-secondary-400">
                        {cat.description}
                      </p>
                    </div>
                    <span className="mt-auto flex items-center gap-1 text-xs font-medium text-secondary-400 dark:text-secondary-500">
                      {cat.articleCount} articles
                      <CaretRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Popular articles */}
            <div className="mt-12">
              <h2 className="mb-4 text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                Popular Articles
              </h2>
              <div className="divide-y divide-secondary-100 dark:divide-secondary-800 rounded-2xl bg-white dark:bg-secondary-900 ring-1 ring-secondary-200/60 dark:ring-secondary-800 shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40">
                {POPULAR_ARTICLES.map((article, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveCategory(article.categoryId)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors first:rounded-t-2xl last:rounded-b-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
                  >
                    <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200">
                      {article.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500">
                      <Eye className="h-3.5 w-3.5" />
                      {article.views.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Article list for selected category */
          <div>
            <div className="mb-6 flex items-center gap-3">
              {(() => {
                const Icon = activeCat.icon;
                return (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/50">
                    <Icon weight="duotone" className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                  </div>
                );
              })()}
              <div>
                <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  {activeCat.title}
                </h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">{activeCat.articleCount} articles</p>
              </div>
            </div>
            <div className="space-y-3">
              {activeCat.articles.map((article, i) => (
                <div
                  key={article.id}
                  className={cn(
                    "rounded-2xl bg-white dark:bg-secondary-900 p-5",
                    "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
                    "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40",
                    "hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]",
                    "transition-all duration-300 cursor-pointer"
                  )}
                  style={{ animation: `staggerIn 0.4s ${SPRING} ${i * 80}ms both` }}
                >
                  <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{article.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary-500 dark:text-secondary-400">
                    {article.excerpt}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-secondary-400 dark:text-secondary-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {article.readTime} read
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {article.helpfulCount} found helpful
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {article.views.toLocaleString()} views
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

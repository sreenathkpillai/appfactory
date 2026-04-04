"use client";

import { useState, lazy, Suspense } from "react";

/* ------------------------------------------------------------------ */
/*  Feature registry — every page-level variant in the library         */
/* ------------------------------------------------------------------ */

const FEATURES: Record<string, { label: string; variants: { id: string; label: string; load: () => Promise<{ default: React.ComponentType }> }[] }> = {
  "auth-login": {
    label: "Auth Login",
    variants: [
      { id: "email-password", label: "Email Password", load: () => import("@features/auth-login/variants/email-password") },
      { id: "social-oauth", label: "Social OAuth", load: () => import("@features/auth-login/variants/social-oauth") },
      { id: "magic-link", label: "Magic Link", load: () => import("@features/auth-login/variants/magic-link") },
    ],
  },
  dashboard: {
    label: "Dashboard",
    variants: [
      { id: "stats-grid", label: "Stats Grid", load: () => import("@features/dashboard/variants/stats-grid") },
      { id: "analytics-dashboard", label: "Analytics Dashboard", load: () => import("@features/dashboard/variants/analytics-dashboard") },
      { id: "activity-feed", label: "Activity Feed", load: () => import("@features/dashboard/variants/activity-feed") },
    ],
  },
  "landing-page": {
    label: "Landing Page",
    variants: [
      { id: "hero-centered", label: "Hero Centered", load: () => import("@features/landing-page/variants/hero-centered") },
      { id: "hero-split", label: "Hero Split", load: () => import("@features/landing-page/variants/hero-split") },
      { id: "hero-gradient", label: "Hero Gradient", load: () => import("@features/landing-page/variants/hero-gradient") },
    ],
  },
  "sidebar-nav": {
    label: "Sidebar Nav",
    variants: [
      { id: "sidebar-collapsible", label: "Collapsible", load: () => import("@features/sidebar-nav/variants/sidebar-collapsible") },
      { id: "sidebar-minimal", label: "Minimal", load: () => import("@features/sidebar-nav/variants/sidebar-minimal") },
      { id: "sidebar-top-nav", label: "Top Nav", load: () => import("@features/sidebar-nav/variants/sidebar-top-nav") },
    ],
  },
  settings: {
    label: "Settings",
    variants: [
      { id: "settings-tabbed", label: "Tabbed", load: () => import("@features/settings/variants/settings-tabbed") },
      { id: "settings-sections", label: "Sections", load: () => import("@features/settings/variants/settings-sections") },
      { id: "settings-modal", label: "Modal", load: () => import("@features/settings/variants/settings-modal") },
    ],
  },
  "user-profile": {
    label: "User Profile",
    variants: [
      { id: "profile-header-card", label: "Header Card", load: () => import("@features/user-profile/variants/profile-header-card") },
      { id: "profile-sidebar", label: "Sidebar", load: () => import("@features/user-profile/variants/profile-sidebar") },
      { id: "profile-minimal", label: "Minimal", load: () => import("@features/user-profile/variants/profile-minimal") },
    ],
  },
  notifications: {
    label: "Notifications",
    variants: [
      { id: "notifications-inbox", label: "Inbox", load: () => import("@features/notifications/variants/notifications-inbox") },
      { id: "notifications-feed", label: "Feed", load: () => import("@features/notifications/variants/notifications-feed") },
      { id: "notifications-panel", label: "Panel", load: () => import("@features/notifications/variants/notifications-panel") },
    ],
  },
  onboarding: {
    label: "Onboarding",
    variants: [
      { id: "onboarding-stepper", label: "Stepper", load: () => import("@features/onboarding/variants/onboarding-stepper") },
      { id: "onboarding-carousel", label: "Carousel", load: () => import("@features/onboarding/variants/onboarding-carousel") },
      { id: "onboarding-checklist", label: "Checklist", load: () => import("@features/onboarding/variants/onboarding-checklist") },
    ],
  },
  search: {
    label: "Search",
    variants: [
      { id: "search-spotlight", label: "Spotlight", load: () => import("@features/search/variants/search-spotlight") },
      { id: "search-sidebar", label: "Sidebar", load: () => import("@features/search/variants/search-sidebar") },
      { id: "search-inline", label: "Inline", load: () => import("@features/search/variants/search-inline") },
    ],
  },
  "file-upload": {
    label: "File Upload",
    variants: [
      { id: "upload-dropzone", label: "Dropzone", load: () => import("@features/file-upload/variants/upload-dropzone") },
      { id: "upload-compact", label: "Compact", load: () => import("@features/file-upload/variants/upload-compact") },
      { id: "upload-gallery", label: "Gallery", load: () => import("@features/file-upload/variants/upload-gallery") },
    ],
  },
  "error-pages": {
    label: "Error Pages",
    variants: [
      { id: "error-illustrated", label: "Illustrated", load: () => import("@features/error-pages/variants/error-illustrated") },
      { id: "error-minimal", label: "Minimal", load: () => import("@features/error-pages/variants/error-minimal") },
      { id: "error-interactive", label: "Interactive", load: () => import("@features/error-pages/variants/error-interactive") },
    ],
  },
  pricing: {
    label: "Pricing",
    variants: [
      { id: "pricing-cards", label: "Cards", load: () => import("@features/pricing/variants/pricing-cards") },
      { id: "pricing-comparison", label: "Comparison", load: () => import("@features/pricing/variants/pricing-comparison") },
      { id: "pricing-slider", label: "Slider", load: () => import("@features/pricing/variants/pricing-slider") },
    ],
  },
  "team-management": {
    label: "Team Management",
    variants: [
      { id: "team-table", label: "Table", load: () => import("@features/team-management/variants/team-table") },
      { id: "team-cards", label: "Cards", load: () => import("@features/team-management/variants/team-cards") },
      { id: "team-directory", label: "Directory", load: () => import("@features/team-management/variants/team-directory") },
    ],
  },
  analytics: {
    label: "Analytics",
    variants: [
      { id: "analytics-overview", label: "Overview", load: () => import("@features/analytics/variants/analytics-overview") },
      { id: "analytics-realtime", label: "Realtime", load: () => import("@features/analytics/variants/analytics-realtime") },
      { id: "analytics-reports", label: "Reports", load: () => import("@features/analytics/variants/analytics-reports") },
    ],
  },
  "activity-log": {
    label: "Activity Log",
    variants: [
      { id: "activity-timeline", label: "Timeline", load: () => import("@features/activity-log/variants/activity-timeline") },
      { id: "activity-table", label: "Table", load: () => import("@features/activity-log/variants/activity-table") },
      { id: "activity-feed", label: "Feed", load: () => import("@features/activity-log/variants/activity-feed") },
    ],
  },
  billing: {
    label: "Billing",
    variants: [
      { id: "billing-overview", label: "Overview", load: () => import("@features/billing/variants/billing-overview") },
      { id: "billing-invoices", label: "Invoices", load: () => import("@features/billing/variants/billing-invoices") },
      { id: "billing-usage", label: "Usage", load: () => import("@features/billing/variants/billing-usage") },
    ],
  },
  chat: {
    label: "Chat",
    variants: [
      { id: "chat-messenger", label: "Messenger", load: () => import("@features/chat/variants/chat-messenger") },
      { id: "chat-bubble", label: "Bubble", load: () => import("@features/chat/variants/chat-bubble") },
      { id: "chat-threads", label: "Threads", load: () => import("@features/chat/variants/chat-threads") },
    ],
  },
  kanban: {
    label: "Kanban",
    variants: [
      { id: "kanban-classic", label: "Classic", load: () => import("@features/kanban/variants/kanban-classic") },
      { id: "kanban-swimlane", label: "Swimlane", load: () => import("@features/kanban/variants/kanban-swimlane") },
      { id: "kanban-timeline", label: "Timeline", load: () => import("@features/kanban/variants/kanban-timeline") },
    ],
  },
  calendar: {
    label: "Calendar",
    variants: [
      { id: "calendar-month", label: "Month", load: () => import("@features/calendar/variants/calendar-month") },
      { id: "calendar-week", label: "Week", load: () => import("@features/calendar/variants/calendar-week") },
      { id: "calendar-agenda", label: "Agenda", load: () => import("@features/calendar/variants/calendar-agenda") },
    ],
  },
  "api-keys": {
    label: "API Keys",
    variants: [
      { id: "api-keys-table", label: "Table", load: () => import("@features/api-keys/variants/api-keys-table") },
      { id: "api-keys-cards", label: "Cards", load: () => import("@features/api-keys/variants/api-keys-cards") },
      { id: "api-keys-detail", label: "Detail", load: () => import("@features/api-keys/variants/api-keys-detail") },
    ],
  },
  integrations: {
    label: "Integrations",
    variants: [
      { id: "integrations-marketplace", label: "Marketplace", load: () => import("@features/integrations/variants/integrations-marketplace") },
      { id: "integrations-connected", label: "Connected", load: () => import("@features/integrations/variants/integrations-connected") },
      { id: "integrations-workflow", label: "Workflow", load: () => import("@features/integrations/variants/integrations-workflow") },
    ],
  },
  "email-templates": {
    label: "Email Templates",
    variants: [
      { id: "email-gallery", label: "Gallery", load: () => import("@features/email-templates/variants/email-gallery") },
      { id: "email-editor", label: "Editor", load: () => import("@features/email-templates/variants/email-editor") },
      { id: "email-analytics", label: "Analytics", load: () => import("@features/email-templates/variants/email-analytics") },
    ],
  },
  "audit-log": {
    label: "Audit Log",
    variants: [
      { id: "audit-stream", label: "Stream", load: () => import("@features/audit-log/variants/audit-stream") },
      { id: "audit-table", label: "Table", load: () => import("@features/audit-log/variants/audit-table") },
      { id: "audit-timeline", label: "Timeline", load: () => import("@features/audit-log/variants/audit-timeline") },
    ],
  },
  "help-center": {
    label: "Help Center",
    variants: [
      { id: "help-knowledge-base", label: "Knowledge Base", load: () => import("@features/help-center/variants/help-knowledge-base") },
      { id: "help-faq", label: "FAQ", load: () => import("@features/help-center/variants/help-faq") },
      { id: "help-contact", label: "Contact", load: () => import("@features/help-center/variants/help-contact") },
    ],
  },
  "media-gallery": {
    label: "Media Gallery",
    variants: [
      { id: "gallery-grid", label: "Grid", load: () => import("@features/media-gallery/variants/gallery-grid") },
      { id: "gallery-carousel", label: "Carousel", load: () => import("@features/media-gallery/variants/gallery-carousel") },
      { id: "gallery-table", label: "Table", load: () => import("@features/media-gallery/variants/gallery-table") },
    ],
  },
  "roles-permissions": {
    label: "Roles & Permissions",
    variants: [
      { id: "roles-matrix", label: "Matrix", load: () => import("@features/roles-permissions/variants/roles-matrix") },
      { id: "roles-cards", label: "Cards", load: () => import("@features/roles-permissions/variants/roles-cards") },
      { id: "roles-detail", label: "Detail", load: () => import("@features/roles-permissions/variants/roles-detail") },
    ],
  },
  reports: {
    label: "Reports",
    variants: [
      { id: "reports-dashboard", label: "Dashboard", load: () => import("@features/reports/variants/reports-dashboard") },
      { id: "reports-viewer", label: "Viewer", load: () => import("@features/reports/variants/reports-viewer") },
      { id: "reports-scheduled", label: "Scheduled", load: () => import("@features/reports/variants/reports-scheduled") },
    ],
  },
  changelog: {
    label: "Changelog",
    variants: [
      { id: "changelog-timeline", label: "Timeline", load: () => import("@features/changelog/variants/changelog-timeline") },
      { id: "changelog-cards", label: "Cards", load: () => import("@features/changelog/variants/changelog-cards") },
      { id: "changelog-modal", label: "Modal", load: () => import("@features/changelog/variants/changelog-modal") },
    ],
  },
  comments: {
    label: "Comments",
    variants: [
      { id: "comments-thread", label: "Thread", load: () => import("@features/comments/variants/comments-thread") },
      { id: "comments-annotations", label: "Annotations", load: () => import("@features/comments/variants/comments-annotations") },
      { id: "comments-feedback", label: "Feedback", load: () => import("@features/comments/variants/comments-feedback") },
    ],
  },
  bookmarks: {
    label: "Bookmarks",
    variants: [
      { id: "bookmarks-grid", label: "Grid", load: () => import("@features/bookmarks/variants/bookmarks-grid") },
      { id: "bookmarks-list", label: "List", load: () => import("@features/bookmarks/variants/bookmarks-list") },
      { id: "bookmarks-board", label: "Board", load: () => import("@features/bookmarks/variants/bookmarks-board") },
    ],
  },
  "data-import": {
    label: "Data Import",
    variants: [
      { id: "import-wizard", label: "Wizard", load: () => import("@features/data-import/variants/import-wizard") },
      { id: "import-direct", label: "Direct", load: () => import("@features/data-import/variants/import-direct") },
      { id: "import-connector", label: "Connector", load: () => import("@features/data-import/variants/import-connector") },
    ],
  },
  invoices: {
    label: "Invoices",
    variants: [
      { id: "invoices-table", label: "Table", load: () => import("@features/invoices/variants/invoices-table") },
      { id: "invoices-detail", label: "Detail", load: () => import("@features/invoices/variants/invoices-detail") },
      { id: "invoices-create", label: "Create", load: () => import("@features/invoices/variants/invoices-create") },
    ],
  },
  subscriptions: {
    label: "Subscriptions",
    variants: [
      { id: "subscriptions-overview", label: "Overview", load: () => import("@features/subscriptions/variants/subscriptions-overview") },
      { id: "subscriptions-plans", label: "Plans", load: () => import("@features/subscriptions/variants/subscriptions-plans") },
      { id: "subscriptions-checkout", label: "Checkout", load: () => import("@features/subscriptions/variants/subscriptions-checkout") },
    ],
  },
  "multi-tenant": {
    label: "Multi-Tenant",
    variants: [
      { id: "tenant-switcher", label: "Switcher", load: () => import("@features/multi-tenant/variants/tenant-switcher") },
      { id: "tenant-settings", label: "Settings", load: () => import("@features/multi-tenant/variants/tenant-settings") },
      { id: "tenant-billing", label: "Billing", load: () => import("@features/multi-tenant/variants/tenant-billing") },
    ],
  },
  "two-factor-auth": {
    label: "Two-Factor Auth",
    variants: [
      { id: "tfa-setup", label: "Setup", load: () => import("@features/two-factor-auth/variants/tfa-setup") },
      { id: "tfa-verify", label: "Verify", load: () => import("@features/two-factor-auth/variants/tfa-verify") },
      { id: "tfa-manage", label: "Manage", load: () => import("@features/two-factor-auth/variants/tfa-manage") },
    ],
  },
  webhooks: {
    label: "Webhooks",
    variants: [
      { id: "webhooks-list", label: "List", load: () => import("@features/webhooks/variants/webhooks-list") },
      { id: "webhooks-logs", label: "Logs", load: () => import("@features/webhooks/variants/webhooks-logs") },
      { id: "webhooks-events", label: "Events", load: () => import("@features/webhooks/variants/webhooks-events") },
    ],
  },
  "status-page": {
    label: "Status Page",
    variants: [
      { id: "status-overview", label: "Overview", load: () => import("@features/status-page/variants/status-overview") },
      { id: "status-incidents", label: "Incidents", load: () => import("@features/status-page/variants/status-incidents") },
      { id: "status-admin", label: "Admin", load: () => import("@features/status-page/variants/status-admin") },
    ],
  },
  referrals: {
    label: "Referrals",
    variants: [
      { id: "referrals-dashboard", label: "Dashboard", load: () => import("@features/referrals/variants/referrals-dashboard") },
      { id: "referrals-invite", label: "Invite", load: () => import("@features/referrals/variants/referrals-invite") },
      { id: "referrals-leaderboard", label: "Leaderboard", load: () => import("@features/referrals/variants/referrals-leaderboard") },
    ],
  },
  "feature-flags": {
    label: "Feature Flags",
    variants: [
      { id: "flags-list", label: "List", load: () => import("@features/feature-flags/variants/flags-list") },
      { id: "flags-detail", label: "Detail", load: () => import("@features/feature-flags/variants/flags-detail") },
      { id: "flags-analytics", label: "Analytics", load: () => import("@features/feature-flags/variants/flags-analytics") },
    ],
  },
  "content-editor": {
    label: "Content Editor",
    variants: [
      { id: "editor-block", label: "Block", load: () => import("@features/content-editor/variants/editor-block") },
      { id: "editor-markdown", label: "Markdown", load: () => import("@features/content-editor/variants/editor-markdown") },
      { id: "editor-wysiwyg", label: "WYSIWYG", load: () => import("@features/content-editor/variants/editor-wysiwyg") },
    ],
  },
  surveys: {
    label: "Surveys",
    variants: [
      { id: "survey-builder", label: "Builder", load: () => import("@features/surveys/variants/survey-builder") },
      { id: "survey-respond", label: "Respond", load: () => import("@features/surveys/variants/survey-respond") },
      { id: "survey-results", label: "Results", load: () => import("@features/surveys/variants/survey-results") },
    ],
  },
  forums: {
    label: "Forums",
    variants: [
      { id: "forum-categories", label: "Categories", load: () => import("@features/forums/variants/forum-categories") },
      { id: "forum-thread", label: "Thread", load: () => import("@features/forums/variants/forum-thread") },
      { id: "forum-profile", label: "Profile", load: () => import("@features/forums/variants/forum-profile") },
    ],
  },
  "notification-prefs": {
    label: "Notification Prefs",
    variants: [
      { id: "prefs-matrix", label: "Matrix", load: () => import("@features/notification-prefs/variants/prefs-matrix") },
      { id: "prefs-cards", label: "Cards", load: () => import("@features/notification-prefs/variants/prefs-cards") },
      { id: "prefs-channels", label: "Channels", load: () => import("@features/notification-prefs/variants/prefs-channels") },
    ],
  },
  "tags-labels": {
    label: "Tags & Labels",
    variants: [
      { id: "tags-manager", label: "Manager", load: () => import("@features/tags-labels/variants/tags-manager") },
      { id: "tags-picker", label: "Picker", load: () => import("@features/tags-labels/variants/tags-picker") },
      { id: "tags-cloud", label: "Cloud", load: () => import("@features/tags-labels/variants/tags-cloud") },
    ],
  },
  "custom-fields": {
    label: "Custom Fields",
    variants: [
      { id: "fields-builder", label: "Builder", load: () => import("@features/custom-fields/variants/fields-builder") },
      { id: "fields-form", label: "Form", load: () => import("@features/custom-fields/variants/fields-form") },
      { id: "fields-table", label: "Table", load: () => import("@features/custom-fields/variants/fields-table") },
    ],
  },
  "dashboard-builder": {
    label: "Dashboard Builder",
    variants: [
      { id: "builder-grid", label: "Grid", load: () => import("@features/dashboard-builder/variants/builder-grid") },
      { id: "builder-templates", label: "Templates", load: () => import("@features/dashboard-builder/variants/builder-templates") },
      { id: "builder-widgets", label: "Widgets", load: () => import("@features/dashboard-builder/variants/builder-widgets") },
    ],
  },
};

const featureKeys = Object.keys(FEATURES);

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 rounded-full border-2 border-primary-300 border-t-tertiary-500 animate-spin" />
    </div>
  );
}

export default function FeatureViewer() {
  const [activeFeature, setActiveFeature] = useState(featureKeys[0]);
  const [activeVariant, setActiveVariant] = useState(0);
  const [dark, setDark] = useState(false);

  const feature = FEATURES[activeFeature];
  const variant = feature.variants[activeVariant];
  const LazyComponent = lazy(variant.load);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50 transition-colors">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-xl border-b border-primary-200 dark:border-primary-800">
          <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
            <h1 className="text-sm font-semibold tracking-tight">Feature Library Viewer</h1>
            <div className="flex items-center gap-3">
              <span className="text-xs text-primary-400">{featureKeys.length} features / {featureKeys.length * 3} variants</span>
              <button
                onClick={() => setDark(!dark)}
                className="px-3 py-1 text-xs font-medium rounded-lg bg-primary-100 dark:bg-primary-800 hover:bg-primary-200 dark:hover:bg-primary-700 transition-colors"
              >
                {dark ? "Light" : "Dark"}
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-[1600px] mx-auto flex">
          {/* Sidebar */}
          <nav className="w-56 shrink-0 h-[calc(100vh-52px)] overflow-y-auto sticky top-[52px] border-r border-primary-200 dark:border-primary-800 py-3 px-2">
            {featureKeys.map((key) => (
              <button
                key={key}
                data-feature={key}
                onClick={() => { setActiveFeature(key); setActiveVariant(0); }}
                className={`w-full text-left px-3 py-1.5 text-xs rounded-md transition-colors mb-0.5 ${
                  activeFeature === key
                    ? "bg-tertiary-100 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300 font-medium"
                    : "text-primary-500 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/30"
                }`}
              >
                {FEATURES[key].label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <main className="flex-1 min-w-0">
            {/* Variant tabs */}
            <div className="sticky top-[52px] z-40 bg-primary-50/90 dark:bg-primary-950/90 backdrop-blur-sm border-b border-primary-200 dark:border-primary-800 px-6 py-2 flex items-center gap-2">
              <span className="text-xs font-medium text-primary-400 dark:text-primary-500 mr-2">{feature.label}:</span>
              {feature.variants.map((v, i) => (
                <button
                  key={v.id}
                  data-variant={v.id}
                  onClick={() => setActiveVariant(i)}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${
                    activeVariant === i
                      ? "bg-tertiary-500 text-white font-medium"
                      : "text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            {/* Component render area */}
            <div className="p-6" data-testid="feature-render-area">
              <Suspense fallback={<LoadingFallback />}>
                <LazyComponent key={`${activeFeature}-${variant.id}`} />
              </Suspense>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

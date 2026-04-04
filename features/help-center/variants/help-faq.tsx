"use client";

import * as React from "react";
import {
  MagnifyingGlass,
  CaretDown,
  ThumbsUp,
  ThumbsDown,
  Envelope,
  ChatCircle,
  ListBullets,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(12px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: "general",
    title: "General",
    items: [
      { id: "g1", question: "What is included in the free trial?", answer: "The 14-day free trial includes full access to all features on our Pro plan. No credit card is required to start. You can invite up to 10 team members and create unlimited projects during the trial period." },
      { id: "g2", question: "How do I invite team members?", answer: "Navigate to Settings, then Team Members, and click the Invite button. Enter their email addresses and assign a role (Admin, Member, or Viewer). They will receive an invitation link valid for 7 days." },
      { id: "g3", question: "Can I export my data at any time?", answer: "Yes. You retain full ownership of your data. Go to Settings, then Data Export to download a complete archive in JSON or CSV format. Exports include all projects, tasks, comments, and file attachments." },
      { id: "g4", question: "Is there a mobile app available?", answer: "We offer native iOS and Android apps available on the App Store and Google Play. The mobile apps support push notifications, offline mode, and all core features including task management and real-time chat." },
    ],
  },
  {
    id: "billing",
    title: "Billing",
    items: [
      { id: "b1", question: "What payment methods do you accept?", answer: "We accept all major credit and debit cards (Visa, Mastercard, American Express), PayPal, and wire transfers for annual Enterprise plans. All payments are processed securely through Stripe." },
      { id: "b2", question: "Can I switch plans mid-cycle?", answer: "Absolutely. Upgrades take effect immediately and you are charged a prorated amount for the remaining billing period. Downgrades take effect at the start of your next billing cycle." },
      { id: "b3", question: "How do I cancel my subscription?", answer: "Go to Settings, then Billing, and click Cancel Subscription. Your access continues until the end of your current billing period. We do not offer partial refunds, but you can downgrade to the free tier at any time." },
    ],
  },
  {
    id: "technical",
    title: "Technical",
    items: [
      { id: "t1", question: "What are the API rate limits?", answer: "Free plans allow 100 requests per minute. Pro plans allow 1,000 per minute. Enterprise plans have configurable limits. If you exceed the limit, you will receive a 429 response with a Retry-After header indicating when to retry." },
      { id: "t2", question: "Do you support webhooks?", answer: "Yes. Configure webhooks in Settings under Integrations. We support events for resource creation, updates, deletions, and status changes. Each webhook delivery includes an HMAC signature for verification." },
      { id: "t3", question: "What browsers are supported?", answer: "We support the latest two major versions of Chrome, Firefox, Safari, and Edge. We also support Chromium-based browsers like Brave and Arc. Internet Explorer is not supported." },
      { id: "t4", question: "How is data backed up?", answer: "All data is backed up continuously with point-in-time recovery. Backups are stored in geographically separate regions. Full disaster recovery testing is performed quarterly, with an RPO of under 1 minute and an RTO of under 15 minutes." },
    ],
  },
  {
    id: "security",
    title: "Security",
    items: [
      { id: "s1", question: "Is my data encrypted?", answer: "Yes. Data is encrypted at rest using AES-256 and in transit using TLS 1.3. Database encryption keys are managed through AWS KMS with automatic annual rotation. We also support customer-managed encryption keys on Enterprise plans." },
      { id: "s2", question: "Do you support Single Sign-On?", answer: "SSO via SAML 2.0 and OpenID Connect is available on Business and Enterprise plans. We integrate with Okta, Azure AD, Google Workspace, and OneLogin. SCIM provisioning is available for automated user lifecycle management." },
      { id: "s3", question: "What compliance certifications do you hold?", answer: "We maintain SOC 2 Type II, ISO 27001, and GDPR compliance. Our infrastructure is hosted in SOC 2 certified data centers. Annual penetration testing is conducted by independent third-party firms, and reports are available under NDA." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="rounded bg-tertiary-200/60 dark:bg-tertiary-700/40 px-0.5">{part}</mark>
    ) : (
      part
    )
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function AccordionItem({
  item,
  isOpen,
  onToggle,
  search,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
  search: string;
}) {
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState(0);
  const [voted, setVoted] = React.useState<"up" | "down" | null>(null);

  React.useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  return (
    <div
      className={cn(
        "rounded-xl ring-1 transition-all duration-300",
        isOpen
          ? "bg-white dark:bg-secondary-900 ring-primary-200 dark:ring-primary-800 shadow-sm shadow-primary-100/40 dark:shadow-primary-950/30"
          : "bg-white dark:bg-secondary-900 ring-secondary-200/60 dark:ring-secondary-800 hover:ring-secondary-300 dark:hover:ring-secondary-700"
      )}
    >
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 rounded-xl"
      >
        <span className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
          {highlightText(item.question, search)}
        </span>
        <CaretDown
          weight="bold"
          className={cn(
            "h-4 w-4 shrink-0 text-secondary-400 dark:text-secondary-500 transition-transform duration-300",
            isOpen && "rotate-180"
          )}
          style={{ transition: `transform 0.35s ${SPRING}` }}
        />
      </button>
      <div
        className="overflow-hidden"
        style={{ height, transition: `height 0.35s ${SPRING}` }}
      >
        <div ref={contentRef} className="px-5 pb-4">
          <p className="text-sm leading-relaxed text-secondary-600 dark:text-secondary-400">
            {highlightText(item.answer, search)}
          </p>
          <div className="mt-3 flex items-center gap-3 border-t border-secondary-100 dark:border-secondary-800 pt-3">
            <span className="text-xs text-secondary-400 dark:text-secondary-500">Was this helpful?</span>
            <button
              onClick={(e) => { e.stopPropagation(); setVoted("up"); }}
              aria-label="Yes, this was helpful"
              className={cn(
                "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                voted === "up"
                  ? "bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400"
                  : "text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
            >
              <ThumbsUp weight={voted === "up" ? "fill" : "regular"} className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setVoted("down"); }}
              aria-label="No, this was not helpful"
              className={cn(
                "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                voted === "down"
                  ? "bg-tertiary-100 dark:bg-tertiary-900/50 text-tertiary-600 dark:text-tertiary-400"
                  : "text-secondary-400 hover:text-tertiary-600 dark:hover:text-tertiary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
            >
              <ThumbsDown weight={voted === "down" ? "fill" : "regular"} className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function HelpFaq() {
  const [search, setSearch] = React.useState("");
  const [openItems, setOpenItems] = React.useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const query = search.trim().toLowerCase();

  const filteredGroups = FAQ_GROUPS.map((group) => ({
    ...group,
    items: query
      ? group.items.filter(
          (item) =>
            item.question.toLowerCase().includes(query) ||
            item.answer.toLowerCase().includes(query)
        )
      : group.items,
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="border-b border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900 px-6 py-10">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-2xl font-bold tracking-tight text-secondary-900 dark:text-secondary-100 sm:text-3xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-secondary-500 dark:text-secondary-400">
            Find quick answers to common questions
          </p>
          {/* Search */}
          <div
            className={cn(
              "mx-auto mt-6 flex max-w-md items-center gap-3 rounded-xl px-4 py-2.5",
              "bg-secondary-100/60 dark:bg-secondary-800/60 backdrop-blur-sm",
              "ring-1 ring-secondary-200/60 dark:ring-secondary-700",
              "focus-within:ring-primary-400 dark:focus-within:ring-primary-600",
              "transition-all duration-300"
            )}
          >
            <MagnifyingGlass className="h-4.5 w-4.5 shrink-0 text-secondary-400 dark:text-secondary-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search frequently asked questions"
              className="w-full bg-transparent text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 dark:placeholder-secondary-500 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10 lg:grid lg:grid-cols-[200px_1fr] lg:gap-10">
        {/* Side TOC — desktop */}
        <aside className="hidden lg:block">
          <nav className="sticky top-8">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-400 dark:text-secondary-500">
              <ListBullets className="h-4 w-4" />
              Topics
            </h2>
            <ul className="space-y-1">
              {filteredGroups.map((group) => (
                <li key={group.id}>
                  <a
                    href={`#faq-${group.id}`}
                    className="block rounded-md px-3 py-1.5 text-sm text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-900 dark:hover:text-secondary-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    {group.title}
                    <span className="ml-1.5 text-xs text-secondary-400 dark:text-secondary-500">
                      ({group.items.length})
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* FAQ groups */}
        <div className="space-y-10">
          {filteredGroups.map((group, gi) => (
            <section
              key={group.id}
              id={`faq-${group.id}`}
              style={{ animation: `fadeInUp 0.5s ${SPRING} ${gi * 80}ms both` }}
            >
              <h2 className="mb-4 text-base font-semibold text-secondary-900 dark:text-secondary-100">
                {group.title}
              </h2>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <AccordionItem
                    key={item.id}
                    item={item}
                    isOpen={openItems.has(item.id)}
                    onToggle={() => toggle(item.id)}
                    search={search}
                  />
                ))}
              </div>
            </section>
          ))}

          {filteredGroups.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-secondary-500 dark:text-secondary-400">
                No questions match your search. Try different keywords.
              </p>
            </div>
          )}

          {/* Contact CTA */}
          <div
            className={cn(
              "rounded-2xl p-8 text-center",
              "bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-950/40 dark:to-secondary-900",
              "ring-1 ring-primary-200/60 dark:ring-primary-800/40"
            )}
          >
            <ChatCircle weight="duotone" className="mx-auto mb-3 h-8 w-8 text-primary-500 dark:text-primary-400" />
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
              Still have questions?
            </h3>
            <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
              Our support team is here to help you get unstuck.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium",
                  "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600",
                  "shadow-sm shadow-primary-300/40 dark:shadow-primary-900/40",
                  "active:scale-[0.98] transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-secondary-950"
                )}
              >
                <Envelope className="h-4 w-4" />
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

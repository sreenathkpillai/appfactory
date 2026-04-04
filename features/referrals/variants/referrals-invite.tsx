"use client";

import * as React from "react";
import {
  PaperPlaneTilt,
  Copy,
  Check,
  X,
  TwitterLogo,
  EnvelopeSimple,
  LinkedinLogo,
  LinkSimple,
  ArrowClockwise,
  Gift,
  QrCode,
  Plus,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReferralsInviteProps {
  appName?: string;
}

type InviteStatus = "pending" | "accepted" | "expired";

interface SentInvite {
  email: string;
  status: InviteStatus;
  sentDate: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes tagIn{0%{opacity:0;transform:scale(0.8)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SHARE_LINK = "https://app.example.com/join?ref=REF-4X7K9M2";

const SENT_INVITES: SentInvite[] = [
  { email: "alex@example.com", status: "accepted", sentDate: "Mar 28" },
  { email: "jordan@example.com", status: "pending", sentDate: "Apr 1" },
  { email: "sam@example.com", status: "expired", sentDate: "Mar 15" },
  { email: "taylor@example.com", status: "pending", sentDate: "Apr 2" },
  { email: "casey@example.com", status: "accepted", sentDate: "Mar 22" },
];

const INVITE_LIMIT = 10;
const INVITES_USED = 5;

const STATUS_STYLES: Record<InviteStatus, { bg: string; text: string; label: string }> = {
  pending: { bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-600 dark:text-primary-300", label: "Pending" },
  accepted: { bg: "bg-tertiary-100 dark:bg-tertiary-900/40", text: "text-tertiary-700 dark:text-tertiary-300", label: "Accepted" },
  expired: { bg: "bg-secondary-100 dark:bg-secondary-900/40", text: "text-secondary-600 dark:text-secondary-400", label: "Expired" },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ReferralsInvite({ appName = "Invite Friends" }: ReferralsInviteProps) {
  const [emails, setEmails] = React.useState<string[]>([]);
  const [inputValue, setInputValue] = React.useState("");
  const [message, setMessage] = React.useState("Hey! I've been using this app and thought you'd love it. Join with my link and we both get $10 credit.");
  const [copied, setCopied] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const remaining = INVITE_LIMIT - INVITES_USED - emails.length;

  const addEmail = React.useCallback((raw: string) => {
    const trimmed = raw.trim().toLowerCase();
    if (trimmed && trimmed.includes("@") && !emails.includes(trimmed) && remaining > 0) {
      setEmails((prev) => [...prev, trimmed]);
    }
    setInputValue("");
  }, [emails, remaining]);

  const removeEmail = React.useCallback((email: string) => {
    setEmails((prev) => prev.filter((e) => e !== email));
  }, []);

  const handleKeyDown = React.useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addEmail(inputValue);
    }
    if (e.key === "Backspace" && !inputValue && emails.length > 0) {
      setEmails((prev) => prev.slice(0, -1));
    }
  }, [inputValue, emails, addEmail]);

  const handleCopy = React.useCallback(() => {
    navigator.clipboard.writeText(SHARE_LINK).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const handleSend = React.useCallback(() => {
    if (emails.length === 0) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setEmails([]);
    }, 1500);
  }, [emails]);

  return (
    <div data-testid="referrals-page" className="min-h-screen bg-primary-50 dark:bg-primary-950 p-4 sm:p-6 lg:p-8">
      <style>{KF}</style>

      {/* Header */}
      <div className="mb-8" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <h1 className="text-2xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">{appName}</h1>
        <p className="mt-1 text-sm text-primary-500 dark:text-primary-400">Invite friends and earn rewards together.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Invite Form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Email Input Card */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
            style={{ animation: `fadeInUp 0.55s ${SPRING} both` }}
          >
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
              Email Addresses
            </label>
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-800 px-3 py-2 focus-within:border-secondary-400 dark:focus-within:border-secondary-500 transition-colors cursor-text min-h-[44px]"
              onClick={() => inputRef.current?.focus()}
            >
              {emails.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary-100 dark:bg-secondary-900/50 px-2 py-1 text-xs font-medium text-secondary-700 dark:text-secondary-300"
                  style={{ animation: `tagIn 0.2s ${SPRING} both` }}
                >
                  {email}
                  <button
                    onClick={(e) => { e.stopPropagation(); removeEmail(email); }}
                    className="rounded hover:bg-secondary-200 dark:hover:bg-secondary-800 p-0.5 transition-colors"
                  >
                    <X size={10} weight="bold" />
                  </button>
                </span>
              ))}
              <input
                ref={inputRef}
                type="email"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => { if (inputValue) addEmail(inputValue); }}
                placeholder={emails.length === 0 ? "Enter email addresses..." : ""}
                className="flex-1 min-w-[160px] bg-transparent text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-primary-400 dark:text-primary-500">Press Enter or comma to add. {remaining > 0 ? `${remaining} invites remaining.` : "Invite limit reached."}</p>

            {/* Message */}
            <label className="mt-4 mb-2 block text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400">
              Personal Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-800 px-3 py-2.5 text-sm text-primary-900 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500 outline-none focus:border-secondary-400 dark:focus:border-secondary-500 transition-colors resize-none"
            />

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={emails.length === 0 || sending}
              className={cn(
                "mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all active:scale-[0.98]",
                emails.length > 0 && !sending
                  ? "bg-primary-900 dark:bg-primary-100 text-white dark:text-primary-900 hover:bg-primary-800 dark:hover:bg-primary-200"
                  : "bg-primary-100 dark:bg-primary-800 text-primary-400 dark:text-primary-500 cursor-not-allowed"
              )}
            >
              {sending ? (
                <span style={{ animation: "shimmer 1.5s linear infinite" }}>Sending...</span>
              ) : (
                <>
                  <PaperPlaneTilt size={16} />
                  Send {emails.length > 0 ? `${emails.length} Invite${emails.length > 1 ? "s" : ""}` : "Invites"}
                </>
              )}
            </button>
          </div>

          {/* OR Divider + Share Link */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
            style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-primary-200 dark:bg-primary-700" />
              <span className="text-xs font-medium text-primary-400 dark:text-primary-500 uppercase tracking-wider">Or share your link</span>
              <div className="h-px flex-1 bg-primary-200 dark:bg-primary-700" />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 flex items-center gap-2 rounded-lg bg-primary-50 dark:bg-primary-800 px-4 py-2.5">
                <LinkSimple size={16} className="text-primary-400 dark:text-primary-500 shrink-0" />
                <span className="font-mono text-sm text-primary-700 dark:text-primary-200 truncate">{SHARE_LINK}</span>
              </div>
              <button
                onClick={handleCopy}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all active:scale-[0.98]",
                  copied
                    ? "bg-tertiary-500 text-white"
                    : "bg-primary-900 dark:bg-primary-100 text-white dark:text-primary-900 hover:bg-primary-800 dark:hover:bg-primary-200"
                )}
              >
                {copied ? <Check size={16} weight="bold" /> : <Copy size={16} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            {/* QR + Social Row */}
            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center justify-center w-20 h-20 rounded-lg border border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-800">
                <QrCode size={40} className="text-primary-300 dark:text-primary-600" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-primary-400 dark:text-primary-500 mr-1">Share on:</span>
                {[
                  { Icon: TwitterLogo, label: "Twitter" },
                  { Icon: EnvelopeSimple, label: "Email" },
                  { Icon: LinkedinLogo, label: "LinkedIn" },
                ].map(({ Icon, label }) => (
                  <button
                    key={label}
                    aria-label={`Share on ${label}`}
                    className="rounded-lg p-2.5 text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800 hover:text-primary-700 dark:hover:text-primary-200 transition-colors active:scale-[0.98]"
                  >
                    <Icon size={20} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reward + Sent Invites */}
        <div className="space-y-5">
          {/* Reward Card */}
          <div
            className="rounded-2xl border border-tertiary-200 dark:border-tertiary-800 bg-gradient-to-br from-tertiary-50 to-secondary-50 dark:from-tertiary-950 dark:to-secondary-950 p-5 shadow-sm shadow-tertiary-200/30 dark:shadow-tertiary-900/30"
            style={{ animation: `fadeInUp 0.55s ${SPRING} both` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Gift size={20} className="text-tertiary-500" />
              <h3 className="text-sm font-medium text-tertiary-900 dark:text-tertiary-100">Referral Reward</h3>
            </div>
            <p className="text-2xl font-semibold text-tertiary-700 dark:text-tertiary-200 mb-1">$10 credit each</p>
            <p className="text-xs text-tertiary-600 dark:text-tertiary-400 leading-relaxed">
              You and your friend both receive $10 credit when they sign up and complete their first action.
            </p>
          </div>

          {/* Invite Limit */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 p-5 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50"
            style={{ animation: `fadeInUp 0.6s ${SPRING} both` }}
          >
            <p className="text-xs font-medium uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-2">Invite Limit</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold text-primary-900 dark:text-primary-50">{INVITE_LIMIT - INVITES_USED}</span>
              <span className="text-sm text-primary-400 dark:text-primary-500">of {INVITE_LIMIT} remaining</span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-primary-100 dark:bg-primary-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-secondary-400 dark:bg-secondary-500 transition-all duration-500"
                style={{ width: `${((INVITE_LIMIT - INVITES_USED) / INVITE_LIMIT) * 100}%` }}
              />
            </div>
          </div>

          {/* Sent Invites */}
          <div
            className="rounded-2xl border border-primary-200 dark:border-primary-800 bg-white dark:bg-primary-900 shadow-sm shadow-primary-200/50 dark:shadow-primary-900/50 overflow-hidden"
            style={{ animation: `fadeInUp 0.65s ${SPRING} both` }}
          >
            <div className="px-5 py-4 border-b border-primary-100 dark:border-primary-800">
              <h3 className="text-sm font-medium text-primary-900 dark:text-primary-100">Sent Invites</h3>
            </div>
            <ul className="divide-y divide-primary-100 dark:divide-primary-800/50">
              {SENT_INVITES.map((invite, i) => {
                const style = STATUS_STYLES[invite.status];
                return (
                  <li
                    key={invite.email}
                    className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-primary-50/50 dark:hover:bg-primary-800/30 transition-colors"
                    style={{ animation: `fadeInUp 0.35s ${SPRING} ${0.05 * i}s both` }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-primary-900 dark:text-primary-100 truncate font-mono">{invite.email}</p>
                      <p className="text-xs text-primary-400 dark:text-primary-500">{invite.sentDate}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", style.bg, style.text)}>
                        {style.label}
                      </span>
                      {invite.status === "expired" && (
                        <button
                          aria-label="Resend invite"
                          className="rounded-lg p-1.5 text-primary-400 dark:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 hover:text-primary-700 dark:hover:text-primary-200 transition-colors active:scale-[0.98]"
                        >
                          <ArrowClockwise size={14} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

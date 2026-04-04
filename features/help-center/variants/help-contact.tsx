"use client";

import * as React from "react";
import {
  Envelope,
  ChatCircle,
  Phone,
  PaperPlaneTilt,
  CheckCircle,
  MapPin,
  Clock,
  TwitterLogo,
  GithubLogo,
  LinkedinLogo,
  Paperclip,
  WarningCircle,
  ShieldCheck,
  CaretDown,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ContactMethod {
  icon: React.ElementType;
  title: string;
  description: string;
  availability: string;
  responseTime: string;
  action: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  priority?: string;
  message?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(12px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes checkPop{0%{transform:scale(0) rotate(-45deg);opacity:0}50%{transform:scale(1.15) rotate(5deg);opacity:1}100%{transform:scale(1) rotate(0deg);opacity:1}}
@keyframes ripple{0%{box-shadow:0 0 0 0 rgba(var(--ripple-rgb),0.3)}100%{box-shadow:0 0 0 20px rgba(var(--ripple-rgb),0)}}`;

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const CONTACT_METHODS: ContactMethod[] = [
  {
    icon: Envelope,
    title: "Email Support",
    description: "Send us a detailed message and our team will get back to you with a thorough response.",
    availability: "24/7 — responses during business hours",
    responseTime: "Under 4 hours",
    action: "Send Email",
  },
  {
    icon: ChatCircle,
    title: "Live Chat",
    description: "Chat with a support specialist in real time for quick questions and troubleshooting.",
    availability: "Mon–Fri, 9 AM – 6 PM EST",
    responseTime: "Under 2 minutes",
    action: "Start Chat",
  },
  {
    icon: Phone,
    title: "Phone Support",
    description: "Speak directly with our senior support engineers for urgent or complex issues.",
    availability: "Mon–Fri, 10 AM – 5 PM EST",
    responseTime: "Immediate",
    action: "Call Now",
  },
];

const SUBJECTS = ["General Inquiry", "Bug Report", "Feature Request", "Billing Question", "Account Issue", "Other"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function HelpContact() {
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    subject: "",
    priority: "",
    message: "",
  });
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.subject) e.subject = "Please select a subject";
    if (!form.priority) e.priority = "Please select a priority";
    if (!form.message.trim()) e.message = "Message is required";
    else if (form.message.trim().length < 20) e.message = "Please provide at least 20 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) setSubmitted(true);
  };

  const update = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Status banner */}
      <div className="border-b border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900 px-6 py-2.5">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 text-sm">
          <ShieldCheck weight="fill" className="h-4 w-4 text-primary-500 dark:text-primary-400" />
          <span className="text-secondary-600 dark:text-secondary-400">All systems operational</span>
          <span className="ml-1 inline-block h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400" />
        </div>
      </div>

      {/* Header */}
      <div className="px-6 py-10 text-center">
        <h1
          className="text-2xl font-bold tracking-tight text-secondary-900 dark:text-secondary-100 sm:text-3xl"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          Get in Touch
        </h1>
        <p
          className="mt-2 text-secondary-500 dark:text-secondary-400"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 60ms both` }}
        >
          Choose your preferred way to reach our support team
        </p>
      </div>

      <div className="mx-auto max-w-5xl px-6 pb-16">
        {/* Contact method cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {CONTACT_METHODS.map((method, i) => {
            const Icon = method.icon;
            return (
              <div
                key={method.title}
                className={cn(
                  "group flex flex-col rounded-2xl p-6",
                  "bg-white dark:bg-secondary-900",
                  "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
                  "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40",
                  "hover:shadow-md hover:shadow-primary-200/30 dark:hover:shadow-primary-900/20",
                  "hover:-translate-y-0.5 transition-all duration-300"
                )}
                style={{ animation: `staggerIn 0.5s ${SPRING} ${i * 80}ms both` }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/50 mb-4">
                  <Icon weight="duotone" className="h-5.5 w-5.5 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{method.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-secondary-500 dark:text-secondary-400">
                  {method.description}
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-secondary-400 dark:text-secondary-500">
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {method.availability}
                  </p>
                  <p>Response: {method.responseTime}</p>
                </div>
                <button
                  className={cn(
                    "mt-auto pt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600",
                    "shadow-sm shadow-primary-300/40 dark:shadow-primary-900/40",
                    "active:scale-[0.98] transition-all duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-secondary-950"
                  )}
                >
                  {method.action}
                </button>
              </div>
            );
          })}
        </div>

        {/* Form + sidebar */}
        <div className="mt-12 lg:grid lg:grid-cols-[1fr_280px] lg:gap-8">
          {/* Contact form */}
          <div
            className={cn(
              "rounded-2xl p-6 sm:p-8",
              "bg-white dark:bg-secondary-900",
              "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
              "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40"
            )}
            style={{ animation: `fadeInUp 0.5s ${SPRING} 300ms both` }}
          >
            {submitted ? (
              <div className="flex flex-col items-center py-12 text-center">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/50"
                  style={{ animation: `checkPop 0.6s ${SPRING} both` }}
                >
                  <CheckCircle weight="fill" className="h-9 w-9 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  Message Sent
                </h3>
                <p className="mt-2 max-w-sm text-sm text-secondary-500 dark:text-secondary-400">
                  Thank you for reaching out. We have received your message and will respond within 4 business hours.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", subject: "", priority: "", message: "" });
                    setFileName(null);
                  }}
                  className="mt-6 rounded-xl px-5 py-2.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <h2 className="mb-6 text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  Send us a Message
                </h2>
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* Name + Email row */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FieldWrapper label="Name" error={errors.name}>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your full name"
                        aria-label="Your name"
                        className={fieldClass(!!errors.name)}
                      />
                    </FieldWrapper>
                    <FieldWrapper label="Email" error={errors.email}>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="you@company.com"
                        aria-label="Your email address"
                        className={fieldClass(!!errors.email)}
                      />
                    </FieldWrapper>
                  </div>

                  {/* Subject + Priority row */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FieldWrapper label="Subject" error={errors.subject}>
                      <div className="relative">
                        <select
                          value={form.subject}
                          onChange={(e) => update("subject", e.target.value)}
                          aria-label="Subject"
                          className={cn(fieldClass(!!errors.subject), "appearance-none pr-9")}
                        >
                          <option value="">Select a subject</option>
                          {SUBJECTS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <CaretDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400 dark:text-secondary-500" />
                      </div>
                    </FieldWrapper>
                    <FieldWrapper label="Priority" error={errors.priority}>
                      <div className="relative">
                        <select
                          value={form.priority}
                          onChange={(e) => update("priority", e.target.value)}
                          aria-label="Priority"
                          className={cn(fieldClass(!!errors.priority), "appearance-none pr-9")}
                        >
                          <option value="">Select priority</option>
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        <CaretDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400 dark:text-secondary-500" />
                      </div>
                    </FieldWrapper>
                  </div>

                  {/* Message */}
                  <FieldWrapper label="Message" error={errors.message}>
                    <textarea
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Describe your issue or question in detail..."
                      aria-label="Your message"
                      rows={5}
                      className={cn(fieldClass(!!errors.message), "resize-none")}
                    />
                  </FieldWrapper>

                  {/* Attachment */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                      Attachment <span className="text-secondary-400 dark:text-secondary-500 font-normal">(optional)</span>
                    </label>
                    <label
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed px-4 py-3",
                        "border-secondary-200 dark:border-secondary-700",
                        "hover:border-primary-300 dark:hover:border-primary-700",
                        "transition-colors duration-200"
                      )}
                    >
                      <Paperclip className="h-4 w-4 text-secondary-400 dark:text-secondary-500" />
                      <span className="text-sm text-secondary-500 dark:text-secondary-400">
                        {fileName ?? "Click to attach a file"}
                      </span>
                      <input
                        type="file"
                        className="sr-only"
                        aria-label="Attach a file"
                        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                      />
                    </label>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium",
                      "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600",
                      "shadow-sm shadow-primary-300/40 dark:shadow-primary-900/40",
                      "active:scale-[0.98] transition-all duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-secondary-950"
                    )}
                  >
                    <PaperPlaneTilt className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside
            className="mt-8 lg:mt-0 space-y-6"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}
          >
            {/* Address */}
            <div className={cn(
              "rounded-2xl p-5",
              "bg-white dark:bg-secondary-900",
              "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
              "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40"
            )}>
              <h3 className="mb-3 text-sm font-semibold text-secondary-900 dark:text-secondary-100">Office</h3>
              <div className="space-y-2 text-sm text-secondary-500 dark:text-secondary-400">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary-400 dark:text-secondary-500" />
                  <span>100 Innovation Drive<br />San Francisco, CA 94105</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-secondary-400 dark:text-secondary-500" />
                  Mon–Fri, 9 AM – 6 PM EST
                </p>
              </div>
            </div>

            {/* Social */}
            <div className={cn(
              "rounded-2xl p-5",
              "bg-white dark:bg-secondary-900",
              "ring-1 ring-secondary-200/60 dark:ring-secondary-800",
              "shadow-sm shadow-secondary-200/60 dark:shadow-secondary-950/40"
            )}>
              <h3 className="mb-3 text-sm font-semibold text-secondary-900 dark:text-secondary-100">Follow Us</h3>
              <div className="flex items-center gap-2">
                {[
                  { Icon: TwitterLogo, label: "Twitter" },
                  { Icon: GithubLogo, label: "GitHub" },
                  { Icon: LinkedinLogo, label: "LinkedIn" },
                ].map(({ Icon, label }) => (
                  <button
                    key={label}
                    aria-label={label}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg",
                      "text-secondary-500 dark:text-secondary-400",
                      "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                      "hover:text-secondary-700 dark:hover:text-secondary-200",
                      "transition-colors duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared form helpers                                                */
/* ------------------------------------------------------------------ */

function FieldWrapper({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-secondary-700 dark:text-secondary-300">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-tertiary-600 dark:text-tertiary-400">
          <WarningCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

function fieldClass(hasError: boolean): string {
  return cn(
    "w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all duration-200",
    "bg-secondary-50 dark:bg-secondary-800/60",
    "text-secondary-900 dark:text-secondary-100",
    "placeholder-secondary-400 dark:placeholder-secondary-500",
    "focus-visible:ring-2 focus-visible:ring-primary-500",
    hasError
      ? "ring-2 ring-tertiary-400 dark:ring-tertiary-600"
      : "ring-1 ring-secondary-200/60 dark:ring-secondary-700"
  );
}

"use client";

import * as React from "react";
import {
  TextT,
  Hash,
  CalendarBlank,
  CaretDown,
  CheckSquare,
  LinkSimple,
  EnvelopeSimple,
  Phone,
  CurrencyDollar,
  ListBullets,
  Info,
  FloppyDisk,
  ArrowCounterClockwise,
  CircleNotch,
  X,
  Check,
  WarningCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type FieldType =
  | "text"
  | "number"
  | "date"
  | "dropdown"
  | "checkbox"
  | "url"
  | "email"
  | "phone"
  | "currency"
  | "multi-select";

interface FieldDef {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  group: string;
  helpText: string;
  options?: string[];
  showWhen?: { fieldId: string; value: string };
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.96)}100%{opacity:1;transform:scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}`;

const TYPE_ICONS: Record<FieldType, React.ElementType> = {
  text: TextT, number: Hash, date: CalendarBlank, dropdown: CaretDown,
  checkbox: CheckSquare, url: LinkSimple, email: EnvelopeSimple,
  phone: Phone, currency: CurrencyDollar, "multi-select": ListBullets,
};

/* ------------------------------------------------------------------ */
/*  Demo field definitions                                             */
/* ------------------------------------------------------------------ */

const FIELD_DEFS: FieldDef[] = [
  { id: "d1", name: "Company Name", type: "text", required: true, placeholder: "Acme Corp", group: "Organization", helpText: "Legal business name" },
  { id: "d2", name: "Industry", type: "dropdown", required: true, placeholder: "Select industry...", group: "Organization", helpText: "Primary business sector", options: ["Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Education"] },
  { id: "d3", name: "Employee Count", type: "number", required: false, placeholder: "150", group: "Organization", helpText: "Total full-time employees" },
  { id: "d4", name: "Website", type: "url", required: false, placeholder: "https://acme.com", group: "Organization", helpText: "Primary company website" },
  { id: "d5", name: "Contact Email", type: "email", required: true, placeholder: "team@acme.com", group: "Contact", helpText: "Primary point of contact" },
  { id: "d6", name: "Phone", type: "phone", required: false, placeholder: "+1 (555) 123-4567", group: "Contact", helpText: "Business phone number" },
  { id: "d7", name: "Contract Value", type: "currency", required: true, placeholder: "25,000.00", group: "Contract", helpText: "Annual contract amount in USD" },
  { id: "d8", name: "Start Date", type: "date", required: true, placeholder: "2026-04-15", group: "Contract", helpText: "Contract effective date" },
  { id: "d9", name: "Is Enterprise", type: "checkbox", required: false, placeholder: "", group: "Contract", helpText: "Enterprise-tier customer" },
  { id: "d10", name: "Plan Type", type: "dropdown", required: true, placeholder: "Select plan...", group: "Contract", helpText: "Only for enterprise customers", options: ["Starter", "Growth", "Scale", "Custom"], showWhen: { fieldId: "d9", value: "true" } },
  { id: "d11", name: "Focus Areas", type: "multi-select", required: false, placeholder: "Add areas...", group: "Metadata", helpText: "Key areas of interest", options: ["AI/ML", "Cloud", "Security", "DevOps", "Data Analytics", "Mobile", "IoT"] },
  { id: "d12", name: "Notes", type: "text", required: false, placeholder: "Additional context...", group: "Metadata", helpText: "Free-form notes about this record" },
];

const DEFAULTS: Record<string, string> = {
  d1: "Acme Corporation", d2: "Technology", d3: "150", d4: "https://acme.com",
  d5: "hello@acme.com", d7: "25000", d8: "2026-04-15",
};

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

function validate(def: FieldDef, value: string): string | null {
  if (def.required && !value.trim()) return `${def.name} is required`;
  if (!value.trim()) return null;
  if (def.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email address";
  if (def.type === "url" && !/^https?:\/\/.+/.test(value)) return "URL must start with http:// or https://";
  if (def.type === "number" && isNaN(Number(value))) return "Must be a valid number";
  if (def.type === "currency" && !/^\d[\d,]*(\.\d{0,2})?$/.test(value.replace(/,/g, ""))) return "Invalid currency amount";
  if (def.type === "phone" && !/^[+\d\s().-]{7,}$/.test(value)) return "Invalid phone number";
  return null;
}

/* ------------------------------------------------------------------ */
/*  Field renderer                                                     */
/* ------------------------------------------------------------------ */

function FieldInput({
  def, value, error, showTooltip, onChange, onToggleTooltip,
}: {
  def: FieldDef; value: string; error: string | null; showTooltip: boolean;
  onChange: (val: string) => void; onToggleTooltip: () => void;
}) {
  const Icon = TYPE_ICONS[def.type];

  const baseCls = cn(
    "w-full rounded-lg border px-3 py-2.5 text-sm transition-all duration-200 outline-none",
    "placeholder:text-primary-400 dark:placeholder:text-primary-500",
    error
      ? "border-red-300 bg-red-50/50 text-red-900 dark:border-red-700 dark:bg-red-950/30 dark:text-red-200 focus:ring-red-200/50 dark:focus:ring-red-900/30"
      : "border-primary-200 bg-white text-primary-900 dark:border-primary-700 dark:bg-primary-950/80 dark:text-primary-100 focus:border-primary-400 focus:ring-2 focus:ring-primary-200/50 dark:focus:border-primary-500 dark:focus:ring-primary-800/50",
  );

  const renderInput = () => {
    switch (def.type) {
      case "checkbox":
        return (
          <button
            type="button"
            onClick={() => onChange(value === "true" ? "false" : "true")}
            className={cn(
              "h-5 w-5 rounded border-2 transition-all duration-200 flex items-center justify-center",
              value === "true"
                ? "bg-primary-600 border-primary-600 dark:bg-primary-500 dark:border-primary-500"
                : "border-primary-300 bg-white dark:border-primary-600 dark:bg-primary-900",
            )}
          >
            {value === "true" && <Check size={12} weight="bold" className="text-white" />}
          </button>
        );

      case "dropdown":
        return (
          <div className="relative">
            <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(baseCls, "appearance-none pr-8")}>
              <option value="">{def.placeholder}</option>
              {def.options?.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <CaretDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" />
          </div>
        );

      case "multi-select": {
        const selected = value ? value.split(",").filter(Boolean) : [];
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 min-h-[36px]">
              {selected.map((tag) => (
                <span key={tag} className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                  "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300",
                  "transition-all duration-150",
                )}>
                  {tag}
                  <button type="button" onClick={() => onChange(selected.filter((t) => t !== tag).join(","))} className="hover:text-red-500 transition-colors">
                    <X size={10} weight="bold" />
                  </button>
                </span>
              ))}
            </div>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value && !selected.includes(e.target.value)) {
                  onChange([...selected, e.target.value].join(","));
                }
              }}
              className={cn(baseCls, "appearance-none pr-8")}
            >
              <option value="">{def.placeholder}</option>
              {def.options?.filter((o) => !selected.includes(o)).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        );
      }

      case "currency":
        return (
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-primary-400 dark:text-primary-500">$</span>
            <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder} className={cn(baseCls, "pl-7")} />
          </div>
        );

      case "url":
        return (
          <div className="relative">
            <LinkSimple size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500" />
            <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder} className={cn(baseCls, "pl-8")} />
          </div>
        );

      case "email":
        return (
          <div className="relative">
            <EnvelopeSimple size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500" />
            <input type="email" value={value} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder} className={cn(baseCls, "pl-8")} />
          </div>
        );

      case "phone":
        return (
          <div className="relative">
            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 dark:text-primary-500" />
            <input type="tel" value={value} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder} className={cn(baseCls, "pl-8")} />
          </div>
        );

      default:
        return <input type={def.type === "number" ? "number" : "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder} className={baseCls} />;
    }
  };

  return (
    <div className="space-y-1.5 relative">
      <div className="flex items-center gap-2">
        <Icon size={13} weight="duotone" className="text-primary-400 dark:text-primary-500" />
        <label className="text-sm font-medium text-primary-700 dark:text-primary-300">
          {def.name}
          {def.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {def.helpText && (
          <button type="button" onClick={onToggleTooltip} className="text-primary-300 hover:text-primary-500 dark:text-primary-600 dark:hover:text-primary-400 transition-colors">
            <Info size={13} />
          </button>
        )}
      </div>
      {showTooltip && (
        <div className={cn(
          "text-xs text-primary-500 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/50 rounded-md px-2.5 py-1.5",
          "animate-[fadeInScale_0.2s_ease-out_both]",
        )}>
          {def.helpText}
        </div>
      )}
      {renderInput()}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1 animate-[shake_0.3s_ease-out]">
          <WarningCircle size={12} /> {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FieldsForm() {
  const [values, setValues] = React.useState<Record<string, string>>(DEFAULTS);
  const [errors, setErrors] = React.useState<Record<string, string | null>>({});
  const [saving, setSaving] = React.useState(false);
  const [tooltips, setTooltips] = React.useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const visibleFields = React.useMemo(() => {
    return FIELD_DEFS.filter((def) => {
      if (!def.showWhen) return true;
      return values[def.showWhen.fieldId] === def.showWhen.value;
    });
  }, [values]);

  const groups = React.useMemo(() => {
    const map = new Map<string, FieldDef[]>();
    visibleFields.forEach((f) => {
      const arr = map.get(f.group) ?? [];
      arr.push(f);
      map.set(f.group, arr);
    });
    return map;
  }, [visibleFields]);

  const handleChange = (id: string, val: string) => {
    setValues((prev) => ({ ...prev, [id]: val }));
    if (submitted) {
      const def = FIELD_DEFS.find((d) => d.id === id);
      if (def) setErrors((prev) => ({ ...prev, [id]: validate(def, val) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const newErrors: Record<string, string | null> = {};
    let hasError = false;
    visibleFields.forEach((def) => {
      const err = validate(def, values[def.id] ?? "");
      newErrors[def.id] = err;
      if (err) hasError = true;
    });
    setErrors(newErrors);
    if (hasError) return;

    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };

  const handleReset = () => {
    setValues(DEFAULTS);
    setErrors({});
    setSubmitted(false);
  };

  const toggleTooltip = (id: string) => {
    setTooltips((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-tertiary-50/20 dark:from-primary-950 dark:via-primary-950 dark:to-tertiary-950/20 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8">
        {/* Header */}
        <div className="animate-[fadeInUp_0.4s_ease-out_both]">
          <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight">Custom Fields</h1>
          <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
            {visibleFields.length} fields in {groups.size} sections
          </p>
        </div>

        {/* Field groups */}
        {Array.from(groups.entries()).map(([groupName, groupFields], gi) => (
          <fieldset
            key={groupName}
            className={cn(
              "rounded-2xl border p-5 sm:p-6 space-y-5",
              "border-primary-200/60 bg-white/90 dark:border-primary-800/40 dark:bg-primary-950/70",
              "shadow-[0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.15)]",
              "animate-[fadeInUp_0.4s_ease-out_both]",
            )}
            style={{ animationDelay: `${gi * 80}ms`, animationTimingFunction: SPRING }}
          >
            <legend className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 px-1">
              {groupName}
            </legend>
            {groupFields.map((def, fi) => (
              <div
                key={def.id}
                className="animate-[fadeInUp_0.3s_ease-out_both]"
                style={{ animationDelay: `${(gi * 80) + (fi * 40)}ms`, animationTimingFunction: SPRING }}
              >
                <FieldInput
                  def={def}
                  value={values[def.id] ?? ""}
                  error={errors[def.id] ?? null}
                  showTooltip={!!tooltips[def.id]}
                  onChange={(val) => handleChange(def.id, val)}
                  onToggleTooltip={() => toggleTooltip(def.id)}
                />
              </div>
            ))}
          </fieldset>
        ))}

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 animate-[fadeInUp_0.4s_ease-out_both]" style={{ animationDelay: "200ms" }}>
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              "rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
              "text-primary-600 hover:bg-primary-100 dark:text-primary-400 dark:hover:bg-primary-800/60",
              "flex items-center gap-1.5",
            )}
          >
            <ArrowCounterClockwise size={14} /> Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className={cn(
              "rounded-lg px-6 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
              "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400",
              "shadow-[0_1px_4px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]",
              "disabled:opacity-60 disabled:pointer-events-none",
              "flex items-center gap-1.5",
            )}
          >
            {saving ? (
              <>
                <CircleNotch size={14} className="animate-[spin_0.8s_linear_infinite]" /> Saving...
              </>
            ) : (
              <>
                <FloppyDisk size={14} /> Save Fields
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

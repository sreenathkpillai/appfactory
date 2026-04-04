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
  Plus,
  Trash,
  DotsSixVertical,
  Eye,
  EyeSlash,
  ArrowsDownUp,
  Warning,
  Faders,
  Asterisk,
  FloppyDisk,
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

interface FieldDefinition {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  defaultValue: string;
  group: string;
  visible: boolean;
  usageCount: number;
  sortOrder: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.96)}100%{opacity:1;transform:scale(1)}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}`;

const FIELD_TYPE_CONFIG: Record<FieldType, { icon: React.ElementType; label: string; color: string }> = {
  text:         { icon: TextT,           label: "Text",         color: "text-primary-600 dark:text-primary-400" },
  number:       { icon: Hash,            label: "Number",       color: "text-tertiary-600 dark:text-tertiary-400" },
  date:         { icon: CalendarBlank,   label: "Date",         color: "text-secondary-600 dark:text-secondary-400" },
  dropdown:     { icon: CaretDown,       label: "Dropdown",     color: "text-primary-500 dark:text-primary-300" },
  checkbox:     { icon: CheckSquare,     label: "Checkbox",     color: "text-green-600 dark:text-green-400" },
  url:          { icon: LinkSimple,      label: "URL",          color: "text-tertiary-500 dark:text-tertiary-300" },
  email:        { icon: EnvelopeSimple,  label: "Email",        color: "text-secondary-500 dark:text-secondary-300" },
  phone:        { icon: Phone,           label: "Phone",        color: "text-primary-700 dark:text-primary-300" },
  currency:     { icon: CurrencyDollar,  label: "Currency",     color: "text-green-600 dark:text-green-400" },
  "multi-select": { icon: ListBullets,  label: "Multi-select", color: "text-tertiary-700 dark:text-tertiary-300" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_FIELDS: FieldDefinition[] = [
  { id: "f1", name: "Company Size", type: "dropdown", required: true, placeholder: "Select size...", defaultValue: "", group: "Organization", visible: true, usageCount: 128, sortOrder: 0 },
  { id: "f2", name: "Annual Revenue", type: "currency", required: false, placeholder: "0.00", defaultValue: "", group: "Organization", visible: true, usageCount: 45, sortOrder: 1 },
  { id: "f3", name: "Website", type: "url", required: false, placeholder: "https://...", defaultValue: "", group: "Organization", visible: true, usageCount: 92, sortOrder: 2 },
  { id: "f4", name: "Contact Email", type: "email", required: true, placeholder: "name@company.com", defaultValue: "", group: "Contact", visible: true, usageCount: 210, sortOrder: 3 },
  { id: "f5", name: "Phone Number", type: "phone", required: false, placeholder: "+1 (555) 000-0000", defaultValue: "", group: "Contact", visible: true, usageCount: 67, sortOrder: 4 },
  { id: "f6", name: "Renewal Date", type: "date", required: true, placeholder: "Select date...", defaultValue: "", group: "Contract", visible: true, usageCount: 34, sortOrder: 5 },
  { id: "f7", name: "Is Enterprise", type: "checkbox", required: false, placeholder: "", defaultValue: "false", group: "Contract", visible: false, usageCount: 19, sortOrder: 6 },
  { id: "f8", name: "Tags", type: "multi-select", required: false, placeholder: "Add tags...", defaultValue: "", group: "Metadata", visible: true, usageCount: 156, sortOrder: 7 },
  { id: "f9", name: "Notes", type: "text", required: false, placeholder: "Additional notes...", defaultValue: "", group: "Metadata", visible: true, usageCount: 88, sortOrder: 8 },
  { id: "f10", name: "Headcount", type: "number", required: false, placeholder: "0", defaultValue: "", group: "Organization", visible: true, usageCount: 41, sortOrder: 9 },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function FieldRow({
  field, index, dragIdx, onDelete, onToggleVis,
}: {
  field: FieldDefinition; index: number; dragIdx: number | null;
  onDelete: (id: string) => void; onToggleVis: (id: string) => void;
}) {
  const cfg = FIELD_TYPE_CONFIG[field.type];
  const Icon = cfg.icon;
  const isDragging = dragIdx === index;

  return (
    <div
      style={{ animationDelay: `${index * 40}ms`, animationTimingFunction: SPRING }}
      className={cn(
        "group flex items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-200",
        "border-primary-200/60 bg-white/80 dark:border-primary-800/40 dark:bg-primary-950/60",
        "shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]",
        "hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)]",
        "hover:border-primary-300 dark:hover:border-primary-700",
        "animate-[fadeInUp_0.4s_ease-out_both]",
        isDragging && "opacity-50 scale-[0.97]",
      )}
    >
      <button className="cursor-grab text-primary-400 hover:text-primary-600 dark:text-primary-600 dark:hover:text-primary-400 transition-colors active:cursor-grabbing">
        <DotsSixVertical size={18} weight="bold" />
      </button>

      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", "bg-primary-50 dark:bg-primary-900/50")}>
        <Icon size={16} weight="duotone" className={cfg.color} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-primary-900 dark:text-primary-100 truncate">{field.name}</span>
          {field.required && <Asterisk size={10} weight="bold" className="text-red-500 dark:text-red-400 shrink-0" />}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-primary-500 dark:text-primary-400">{cfg.label}</span>
          <span className="text-xs text-primary-300 dark:text-primary-700">|</span>
          <span className="text-xs text-primary-400 dark:text-primary-500">{field.group}</span>
        </div>
      </div>

      {field.defaultValue && (
        <span className="hidden sm:inline-block text-xs text-primary-400 dark:text-primary-500 bg-primary-50 dark:bg-primary-900/40 px-2 py-0.5 rounded-md">
          Default: {field.defaultValue}
        </span>
      )}

      <span className="hidden md:inline-block text-xs text-primary-400 dark:text-primary-500 tabular-nums">
        #{field.sortOrder + 1}
      </span>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={() => onToggleVis(field.id)}
          className={cn(
            "rounded-lg p-1.5 transition-all duration-200 active:scale-[0.92]",
            "hover:bg-primary-100 dark:hover:bg-primary-800/60",
            field.visible ? "text-primary-500 dark:text-primary-400" : "text-primary-300 dark:text-primary-600",
          )}
        >
          {field.visible ? <Eye size={15} /> : <EyeSlash size={15} />}
        </button>
        <button
          onClick={() => onDelete(field.id)}
          className="rounded-lg p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all duration-200 active:scale-[0.92]"
        >
          <Trash size={15} />
        </button>
      </div>
    </div>
  );
}

function AddFieldForm({ onAdd }: { onAdd: (f: Omit<FieldDefinition, "id" | "sortOrder" | "usageCount">) => void }) {
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<FieldType>("text");
  const [required, setRequired] = React.useState(false);
  const [placeholder, setPlaceholder] = React.useState("");
  const [group, setGroup] = React.useState("General");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ name: name.trim(), type, required, placeholder, defaultValue: "", group, visible: true });
    setName("");
    setPlaceholder("");
    setRequired(false);
  };

  const inputCls = cn(
    "w-full rounded-lg border px-3 py-2 text-sm transition-all duration-200 outline-none",
    "border-primary-200 bg-white text-primary-900 placeholder:text-primary-400",
    "dark:border-primary-700 dark:bg-primary-950/80 dark:text-primary-100 dark:placeholder:text-primary-500",
    "focus:border-primary-400 focus:ring-2 focus:ring-primary-200/50 dark:focus:border-primary-500 dark:focus:ring-primary-800/50",
  );

  return (
    <form onSubmit={handleSubmit} className={cn(
      "rounded-xl border p-4 space-y-3",
      "border-primary-200/60 bg-primary-25 dark:border-primary-800/40 dark:bg-primary-950/40",
      "animate-[fadeInScale_0.3s_ease-out_both]",
    )}>
      <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-200 flex items-center gap-2">
        <Plus size={14} weight="bold" /> Add New Field
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Field name" className={inputCls} />
        <select value={type} onChange={(e) => setType(e.target.value as FieldType)} className={inputCls}>
          {(Object.keys(FIELD_TYPE_CONFIG) as FieldType[]).map((t) => (
            <option key={t} value={t}>{FIELD_TYPE_CONFIG[t].label}</option>
          ))}
        </select>
        <input value={placeholder} onChange={(e) => setPlaceholder(e.target.value)} placeholder="Placeholder text" className={inputCls} />
        <input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Group name" className={inputCls} />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <button
            type="button"
            onClick={() => setRequired(!required)}
            className={cn(
              "h-5 w-9 rounded-full transition-all duration-300 relative",
              required ? "bg-primary-500 dark:bg-primary-400" : "bg-primary-200 dark:bg-primary-700",
            )}
          >
            <span className={cn(
              "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300",
              required && "translate-x-4",
            )} style={{ transitionTimingFunction: SPRING }} />
          </button>
          <span className="text-xs text-primary-600 dark:text-primary-400">Required</span>
        </label>
        <button
          type="submit"
          disabled={!name.trim()}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200",
            "bg-primary-600 text-white hover:bg-primary-700 active:scale-[0.98]",
            "dark:bg-primary-500 dark:hover:bg-primary-400",
            "disabled:opacity-40 disabled:pointer-events-none",
            "shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)]",
          )}
        >
          Add Field
        </button>
      </div>
    </form>
  );
}

function DeleteDialog({ field, onConfirm, onCancel }: { field: FieldDefinition; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/40 dark:bg-primary-950/60 animate-[fadeInScale_0.2s_ease-out_both]">
      <div className={cn(
        "w-full max-w-sm rounded-2xl border p-6 space-y-4",
        "border-primary-200 bg-white dark:border-primary-800 dark:bg-primary-950",
        "shadow-[0_20px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]",
      )}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40">
            <Warning size={20} weight="duotone" className="text-red-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-100">Delete "{field.name}"?</h3>
            <p className="text-xs text-primary-500 dark:text-primary-400 mt-0.5">
              Used in {field.usageCount} records. This cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-sm text-primary-600 hover:bg-primary-100 dark:text-primary-400 dark:hover:bg-primary-800/60 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-lg px-3 py-1.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 transition-all active:scale-[0.98] shadow-sm">
            Delete Field
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FieldsBuilder() {
  const [fields, setFields] = React.useState<FieldDefinition[]>(INITIAL_FIELDS);
  const [showForm, setShowForm] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<FieldDefinition | null>(null);
  const [previewMode, setPreviewMode] = React.useState(false);
  const [dragIdx] = React.useState<number | null>(null);

  const groups = React.useMemo(() => {
    const map = new Map<string, FieldDefinition[]>();
    fields.forEach((f) => {
      const arr = map.get(f.group) ?? [];
      arr.push(f);
      map.set(f.group, arr);
    });
    return map;
  }, [fields]);

  const handleAdd = (partial: Omit<FieldDefinition, "id" | "sortOrder" | "usageCount">) => {
    const newField: FieldDefinition = {
      ...partial,
      id: `f${Date.now()}`,
      sortOrder: fields.length,
      usageCount: 0,
    };
    setFields((prev) => [...prev, newField]);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    const field = fields.find((f) => f.id === id);
    if (field) setDeleteTarget(field);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setFields((prev) => prev.filter((f) => f.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const toggleVisibility = (id: string) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, visible: !f.visible } : f)));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50/30 dark:from-primary-950 dark:via-primary-950 dark:to-secondary-950/30 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-[fadeInUp_0.4s_ease-out_both]">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-primary-50 tracking-tight flex items-center gap-2">
              <Faders size={24} weight="duotone" className="text-primary-500" />
              Field Builder
            </h1>
            <p className="text-sm text-primary-500 dark:text-primary-400 mt-1">
              {fields.length} fields across {groups.size} groups
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                previewMode
                  ? "bg-tertiary-100 text-tertiary-700 dark:bg-tertiary-900/40 dark:text-tertiary-300"
                  : "bg-primary-100 text-primary-700 dark:bg-primary-800/60 dark:text-primary-300",
                "hover:shadow-sm",
              )}
            >
              <span className="flex items-center gap-1.5">
                <ArrowsDownUp size={14} /> {previewMode ? "Builder" : "Preview"}
              </span>
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400",
                "shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)]",
              )}
            >
              <span className="flex items-center gap-1.5">
                <Plus size={14} weight="bold" /> Add Field
              </span>
            </button>
          </div>
        </div>

        {/* Add form */}
        {showForm && <AddFieldForm onAdd={handleAdd} />}

        {/* Preview mode */}
        {previewMode ? (
          <div className={cn(
            "rounded-2xl border p-6 space-y-5",
            "border-primary-200/60 bg-white/90 dark:border-primary-800/40 dark:bg-primary-950/70",
            "shadow-[0_4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)]",
            "animate-[fadeInScale_0.3s_ease-out_both]",
          )}>
            <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-100">Form Preview</h2>
            {Array.from(groups.entries()).map(([groupName, groupFields]) => (
              <fieldset key={groupName} className="space-y-3">
                <legend className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500">{groupName}</legend>
                {groupFields.filter((f) => f.visible).map((f) => (
                  <div key={f.id} className="space-y-1">
                    <label className="text-sm font-medium text-primary-700 dark:text-primary-300 flex items-center gap-1">
                      {f.name}
                      {f.required && <span className="text-red-500 text-xs">*</span>}
                    </label>
                    {f.type === "checkbox" ? (
                      <div className="h-5 w-5 rounded border border-primary-300 dark:border-primary-600 bg-white dark:bg-primary-900" />
                    ) : (
                      <div className={cn(
                        "rounded-lg border px-3 py-2 text-sm",
                        "border-primary-200 bg-primary-50/50 text-primary-400 dark:border-primary-700 dark:bg-primary-900/50 dark:text-primary-500",
                      )}>
                        {f.placeholder || f.name}
                      </div>
                    )}
                  </div>
                ))}
              </fieldset>
            ))}
            <button className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-[0.98]",
              "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-400",
              "shadow-sm flex items-center gap-1.5",
            )}>
              <FloppyDisk size={14} /> Save
            </button>
          </div>
        ) : (
          /* Builder mode - field list grouped */
          <div className="space-y-6">
            {Array.from(groups.entries()).map(([groupName, groupFields]) => (
              <section key={groupName} className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-500 px-1">
                  {groupName}
                </h2>
                <div className="space-y-2">
                  {groupFields.map((field, i) => (
                    <FieldRow
                      key={field.id}
                      field={field}
                      index={i}
                      dragIdx={dragIdx}
                      onDelete={handleDelete}
                      onToggleVis={toggleVisibility}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <DeleteDialog field={deleteTarget} onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
      )}
    </div>
  );
}

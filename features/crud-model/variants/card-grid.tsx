"use client";

import { useState, useCallback } from "react";

/**
 * Card Grid CRUD Variant
 *
 * Card-based layout showing items in a responsive grid (1-2-3 columns).
 * Click a card to edit via modal. Add button for new records.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - Server component passes items, modelName, modelSlug, fields as props
 * - API routes at /api/{modelSlug} for CRUD operations
 */

interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "number" | "boolean" | "date" | "select";
  required?: boolean;
  options?: string[];
}

interface CrudPageProps {
  items: Record<string, unknown>[];
  modelName: string;
  modelSlug: string;
  fields: FieldConfig[];
  onDelete?: (id: string) => void;
}

function getDisplayValue(item: Record<string, unknown>, fields: FieldConfig[]): string {
  const nameField = fields.find(
    (f) => f.name === "name" || f.name === "title" || f.name === "label"
  );
  if (nameField && item[nameField.name]) return String(item[nameField.name]);
  const firstText = fields.find((f) => f.type === "text");
  if (firstText && item[firstText.name]) return String(item[firstText.name]);
  return String(item.id ?? "Untitled");
}

function getSubtitle(item: Record<string, unknown>, fields: FieldConfig[]): string | null {
  const descField = fields.find(
    (f) => f.name === "description" || f.name === "summary" || f.name === "notes"
  );
  if (descField && item[descField.name]) return String(item[descField.name]);
  return null;
}

export default function CardGridCrud({
  items: initialItems,
  modelName,
  modelSlug,
  fields,
}: CrudPageProps) {
  const [items, setItems] = useState(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setFormData({});
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: Record<string, unknown>) => {
    setEditingId(item.id as string);
    const data: Record<string, unknown> = {};
    for (const f of fields) {
      data[f.name] = item[f.name] ?? "";
    }
    setFormData(data);
    setError(null);
    setShowForm(true);
  };

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      setError(null);

      try {
        const url = editingId
          ? `/api/${modelSlug}/${editingId}`
          : `/api/${modelSlug}`;
        const method = editingId ? "PUT" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Failed to ${editingId ? "update" : "create"} ${modelName}`);
        }

        const saved = await res.json();

        if (editingId) {
          setItems((prev) => prev.map((it) => (it.id === editingId ? saved : it)));
        } else {
          setItems((prev) => [saved, ...prev]);
        }

        setShowForm(false);
        setEditingId(null);
        setFormData({});
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingId, formData, modelSlug, modelName]
  );

  const handleDelete = useCallback(
    async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!confirm(`Delete this ${modelName}?`)) return;
      try {
        const res = await fetch(`/api/${modelSlug}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        setItems((prev) => prev.filter((it) => it.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Delete failed");
      }
    },
    [modelSlug, modelName]
  );

  return (
    <div className="w-full space-y-4" data-testid="crud-container">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{modelName}s</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {items.length} record{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          data-testid="crud-add-btn"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New {modelName}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {/* Card Grid */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-12 text-center">
          <p className="text-text-muted">No {modelName.toLowerCase()}s yet. Create your first one.</p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          data-testid="crud-grid"
        >
          {items.map((item) => {
            const display = getDisplayValue(item, fields);
            const subtitle = getSubtitle(item, fields);

            return (
              <div
                key={item.id as string}
                data-testid="crud-card"
                onClick={() => openEdit(item)}
                className="group cursor-pointer rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary-500/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-text-primary group-hover:text-primary-500 transition-colors">
                    {display}
                  </h3>
                  <button
                    data-testid="crud-delete-btn"
                    onClick={(e) => handleDelete(item.id as string, e)}
                    className="shrink-0 rounded-md p-1 text-text-muted opacity-0 transition-all hover:bg-error/10 hover:text-error group-hover:opacity-100"
                    aria-label="Delete"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>

                {subtitle && (
                  <p className="mt-2 line-clamp-2 text-sm text-text-secondary">{subtitle}</p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {fields
                    .filter(
                      (f) =>
                        f.type !== "text" &&
                        item[f.name] !== undefined &&
                        item[f.name] !== null &&
                        item[f.name] !== ""
                    )
                    .slice(0, 3)
                    .map((f) => (
                      <span
                        key={f.name}
                        className="inline-flex items-center rounded-md bg-primary-500/10 px-2 py-0.5 text-xs font-medium text-primary-500"
                      >
                        {f.label}: {f.type === "boolean" ? (item[f.name] ? "Yes" : "No") : String(item[f.name])}
                      </span>
                    ))}
                </div>

                {item.createdAt && (
                  <p className="mt-3 text-xs text-text-muted">
                    {new Date(item.createdAt as string).toLocaleDateString()}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">
                {editingId ? `Edit ${modelName}` : `New ${modelName}`}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-md p-1 text-text-muted transition-colors hover:text-text-primary"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} data-testid="crud-form" className="space-y-4">
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="mb-1 block text-sm font-medium text-text-secondary">
                    {f.label}
                    {f.required && <span className="text-error"> *</span>}
                  </label>
                  {f.type === "boolean" ? (
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!!formData[f.name]}
                        onChange={(e) => handleFieldChange(f.name, e.target.checked)}
                        className="h-4 w-4 rounded border-border text-primary-500 focus:ring-2 focus:ring-primary-500/50"
                      />
                      <span className="text-sm text-text-primary">Enabled</span>
                    </label>
                  ) : f.type === "select" && f.options ? (
                    <select
                      value={String(formData[f.name] ?? "")}
                      onChange={(e) => handleFieldChange(f.name, e.target.value)}
                      required={f.required}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    >
                      <option value="">Select {f.label}</option>
                      {f.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "date" ? (
                    <input
                      type="datetime-local"
                      value={String(formData[f.name] ?? "")}
                      onChange={(e) => handleFieldChange(f.name, e.target.value)}
                      required={f.required}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    />
                  ) : (
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      value={String(formData[f.name] ?? "")}
                      onChange={(e) =>
                        handleFieldChange(
                          f.name,
                          f.type === "number" ? Number(e.target.value) : e.target.value
                        )
                      }
                      required={f.required}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                      placeholder={f.label}
                    />
                  )}
                </div>
              ))}

              {error && (
                <div className="rounded-lg bg-error/10 border border-error/20 px-3 py-2 text-sm text-error">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="crud-submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : editingId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

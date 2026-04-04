"use client";

import { useState, useCallback } from "react";

/**
 * Split Panel CRUD Variant
 *
 * Master-detail layout: scrollable item list on the left, detail/edit panel on the right.
 * Select an item to view and edit in-place. Desktop-focused with responsive fallback.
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

export default function SplitPanelCrud({
  items: initialItems,
  modelName,
  modelSlug,
  fields,
}: CrudPageProps) {
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItem = items.find((it) => it.id === selectedId) ?? null;

  const selectItem = (id: string) => {
    setSelectedId(id);
    setIsEditing(false);
    setIsCreating(false);
    setError(null);
  };

  const startCreate = () => {
    setSelectedId(null);
    setIsCreating(true);
    setIsEditing(false);
    setFormData({});
    setError(null);
  };

  const startEdit = () => {
    if (!selectedItem) return;
    const data: Record<string, unknown> = {};
    for (const f of fields) {
      data[f.name] = selectedItem[f.name] ?? "";
    }
    setFormData(data);
    setIsEditing(true);
    setError(null);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setIsCreating(false);
    setFormData({});
    setError(null);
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
        const isUpdate = isEditing && selectedId;
        const url = isUpdate
          ? `/api/${modelSlug}/${selectedId}`
          : `/api/${modelSlug}`;
        const method = isUpdate ? "PUT" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Failed to ${isUpdate ? "update" : "create"} ${modelName}`);
        }

        const saved = await res.json();

        if (isUpdate) {
          setItems((prev) => prev.map((it) => (it.id === selectedId ? saved : it)));
        } else {
          setItems((prev) => [saved, ...prev]);
          setSelectedId(saved.id as string);
        }

        setIsEditing(false);
        setIsCreating(false);
        setFormData({});
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsSubmitting(false);
      }
    },
    [isEditing, selectedId, formData, modelSlug, modelName]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm(`Delete this ${modelName}?`)) return;
      try {
        const res = await fetch(`/api/${modelSlug}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        setItems((prev) => prev.filter((it) => it.id !== id));
        if (selectedId === id) {
          setSelectedId(null);
          setIsEditing(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Delete failed");
      }
    },
    [modelSlug, modelName, selectedId]
  );

  const renderForm = () => (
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

      <div className="flex items-center gap-2 pt-2">
        <button
          type="submit"
          data-testid="crud-submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : isCreating ? "Create" : "Update"}
        </button>
        <button
          type="button"
          onClick={cancelEdit}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover"
        >
          Cancel
        </button>
      </div>
    </form>
  );

  const renderDetail = () => {
    if (!selectedItem) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">
            {getDisplayValue(selectedItem, fields)}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={startEdit}
              className="rounded-md p-1.5 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              aria-label="Edit"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
              </svg>
            </button>
            <button
              data-testid="crud-delete-btn"
              onClick={() => handleDelete(selectedItem.id as string)}
              className="rounded-md p-1.5 text-text-secondary transition-colors hover:bg-error/10 hover:text-error"
              aria-label="Delete"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>

        <div className="divide-y divide-border">
          {fields.map((f) => (
            <div key={f.name} className="flex items-start gap-4 py-3">
              <span className="w-28 shrink-0 text-sm font-medium text-text-secondary">
                {f.label}
              </span>
              <span className="text-sm text-text-primary">
                {f.type === "boolean"
                  ? selectedItem[f.name]
                    ? "Yes"
                    : "No"
                  : f.type === "date" && selectedItem[f.name]
                    ? new Date(selectedItem[f.name] as string).toLocaleString()
                    : String(selectedItem[f.name] ?? "—")}
              </span>
            </div>
          ))}
        </div>

        {selectedItem.createdAt && (
          <p className="text-xs text-text-muted">
            Created {new Date(selectedItem.createdAt as string).toLocaleString()}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="w-full" data-testid="crud-container">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{modelName}s</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {items.length} record{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          data-testid="crud-add-btn"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New {modelName}
        </button>
      </div>

      {/* Error */}
      {error && !isEditing && !isCreating && (
        <div className="mb-4 rounded-lg bg-error/10 border border-error/20 px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {/* Split Layout */}
      <div className="flex gap-4 rounded-xl border border-border bg-surface" style={{ minHeight: "500px" }}>
        {/* Left: Item List */}
        <div
          className="w-72 shrink-0 overflow-y-auto border-r border-border"
          data-testid="crud-list"
        >
          {items.length === 0 ? (
            <div className="p-6 text-center text-sm text-text-muted">
              No {modelName.toLowerCase()}s yet
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => {
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id as string}
                    data-testid="crud-list-item"
                    onClick={() => selectItem(item.id as string)}
                    className={`block w-full px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? "bg-primary-500/10 border-l-2 border-l-primary-500"
                        : "hover:bg-surface-hover border-l-2 border-l-transparent"
                    }`}
                  >
                    <p
                      className={`text-sm font-medium truncate ${
                        isSelected ? "text-primary-500" : "text-text-primary"
                      }`}
                    >
                      {getDisplayValue(item, fields)}
                    </p>
                    {item.createdAt && (
                      <p className="mt-0.5 text-xs text-text-muted">
                        {new Date(item.createdAt as string).toLocaleDateString()}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detail / Edit Panel */}
        <div className="flex-1 overflow-y-auto p-6" data-testid="crud-detail-panel">
          {isCreating ? (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                New {modelName}
              </h2>
              {renderForm()}
            </div>
          ) : isEditing && selectedItem ? (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-text-primary">
                Edit {getDisplayValue(selectedItem, fields)}
              </h2>
              {renderForm()}
            </div>
          ) : selectedItem ? (
            renderDetail()
          ) : (
            <div className="flex h-full items-center justify-center text-text-muted">
              <div className="text-center">
                <svg className="mx-auto h-12 w-12 text-text-muted/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <p className="mt-2 text-sm">Select an item to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

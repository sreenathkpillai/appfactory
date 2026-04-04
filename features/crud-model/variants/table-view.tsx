"use client";

import { useState, useCallback } from "react";

/**
 * Table View CRUD Variant
 *
 * Traditional data table with sortable columns, row actions, pagination,
 * and a modal form for creating/editing records. Responsive horizontal scroll on mobile.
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

type SortDirection = "asc" | "desc";

export default function TableViewCrud({
  items: initialItems,
  modelName,
  modelSlug,
  fields,
}: CrudPageProps) {
  const [items, setItems] = useState(initialItems);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const pageSize = 10;

  const sortedItems = [...items].sort((a, b) => {
    if (!sortField) return 0;
    const aVal = String(a[sortField] ?? "");
    const bVal = String(b[sortField] ?? "");
    const cmp = aVal.localeCompare(bVal, undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / pageSize));
  const pagedItems = sortedItems.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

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
    async (id: string) => {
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

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm" data-testid="crud-table">
          <thead>
            <tr className="border-b border-border bg-surface-hover">
              {fields.map((f) => (
                <th
                  key={f.name}
                  className="cursor-pointer select-none px-4 py-3 font-medium text-text-secondary transition-colors hover:text-text-primary"
                  onClick={() => handleSort(f.name)}
                >
                  <span className="inline-flex items-center gap-1">
                    {f.label}
                    {sortField === f.name && (
                      <svg
                        className={`h-3.5 w-3.5 transition-transform ${sortDir === "desc" ? "rotate-180" : ""}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                      </svg>
                    )}
                  </span>
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium text-text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pagedItems.length === 0 ? (
              <tr>
                <td colSpan={fields.length + 1} className="px-4 py-12 text-center text-text-muted">
                  No {modelName.toLowerCase()}s yet. Create your first one.
                </td>
              </tr>
            ) : (
              pagedItems.map((item) => (
                <tr
                  key={item.id as string}
                  data-testid="crud-row"
                  className="bg-surface transition-colors hover:bg-surface-hover"
                >
                  {fields.map((f) => (
                    <td key={f.name} className="px-4 py-3 text-text-primary">
                      {f.type === "boolean"
                        ? item[f.name]
                          ? "Yes"
                          : "No"
                        : f.type === "date" && item[f.name]
                          ? new Date(item[f.name] as string).toLocaleDateString()
                          : String(item[f.name] ?? "—")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openEdit(item)}
                        className="rounded-md p-1.5 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
                        aria-label="Edit"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                        </svg>
                      </button>
                      <button
                        data-testid="crud-delete-btn"
                        onClick={() => handleDelete(item.id as string)}
                        className="rounded-md p-1.5 text-text-secondary transition-colors hover:bg-error/10 hover:text-error"
                        aria-label="Delete"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-text-muted">
            Page {page + 1} of {totalPages}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-md border border-border px-3 py-1.5 text-text-secondary transition-colors hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="rounded-md border border-border px-3 py-1.5 text-text-secondary transition-colors hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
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

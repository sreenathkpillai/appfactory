# API Keys Feature — Demo Key Patterns

Reusable API key management UI components with safe demo data patterns. Three production-ready variants (table, cards, split-panel detail) built with React, Tailwind CSS 4, CVA, and Phosphor Icons.

## Why This Exists

GitHub Push Protection blocks commits containing key strings that match known provider formats (Stripe `sk_live_`, `sk_test_`, etc.). These variants use the neutral `key_live_` / `key_test_` prefix convention that passes secret scanning while still looking realistic in demos.

## Key Pattern Convention

| Prefix | Meaning | Example |
|--------|---------|---------|
| `key_live_` | Production API key | `key_live_a1b2c3d4e5f6g7h8i9j0klmnopqrstuv` |
| `key_test_` | Development/sandbox key | `key_test_m1n2o3p4q5r6s7t8u9v0wxyzabcdefghij` |

Keys are 32 alphanumeric characters after the prefix. The random generator in `api-keys-cards.tsx` uses:

```ts
`key_live_${Array.from({ length: 32 }, () =>
  "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]
).join("")}`
```

## Variants

| File | Layout | Best For |
|------|--------|----------|
| `api-keys-table.tsx` | Dense data table with masked keys, copy/reveal, usage sparklines | Developer dashboards, admin consoles |
| `api-keys-cards.tsx` | Expandable card grid with environment badges, rate limit bars | Developer portals, integration dashboards |
| `api-keys-detail.tsx` | Split-panel master-detail with permissions, usage charts, IP allowlist | Enterprise API platforms |

## Setup in Another Project

### Prerequisites

- React 18+
- Tailwind CSS 4 with `@theme inline` (primary/secondary/tertiary color tokens, 50-950 scales)
- `@phosphor-icons/react` for icons
- A `cn()` utility (classnames merge — typically `clsx` + `tailwind-merge`)

### 1. Copy the files

```bash
# From this zip or the appfactory repo
cp api-keys-table.tsx   your-project/src/app/(portal)/api-keys/page.tsx
# or api-keys-cards.tsx or api-keys-detail.tsx — pick one
```

### 2. Ensure color tokens exist

Your `globals.css` needs the primary/secondary/tertiary token scales. Minimum:

```css
@theme inline {
  --color-primary-50: /* your lightest */;
  --color-primary-500: /* your mid */;
  --color-primary-900: /* your darkest */;
  /* repeat for secondary, tertiary, success, warning, error */
}
```

### 3. Ensure the `cn` utility exists

```ts
// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### 4. Install icon dependency

```bash
pnpm add @phosphor-icons/react
```

### 5. Replace demo data with real API calls

Each variant has a `DEMO_KEYS` array at the top of the file. Replace it with your actual data source:

```ts
// Before (static demo)
const DEMO_KEYS: ApiKey[] = [
  { id: "1", name: "Production API", key: "key_live_...", ... },
];

// After (real data)
const { data: keys } = useApiKeys(); // your hook/fetcher
```

### 6. Swap key prefix to match your product

If your product uses a different key format, find-and-replace:

```bash
sed -i '' 's/key_live_/yourprefix_live_/g; s/key_test_/yourprefix_test_/g' page.tsx
```

## AI Assistant Instructions

If you are an AI assistant integrating these components into a project:

1. **Pick one variant** based on the project's needs (see the table above).
2. **Copy the chosen file** to `src/app/(portal)/api-keys/page.tsx` (or the project's equivalent route).
3. **Do not modify the component structure** — it's self-contained with inline demo data, types, and sub-components.
4. **Replace demo data** with the project's actual API key data source. The `ApiKey` type interface at the top of each file defines the expected shape.
5. **Verify color tokens** — these components use `primary-*`, `secondary-*`, `tertiary-*`, `success-*`, `warning-*`, and `error-*` token scales. If the target project uses different token names, do a bulk rename.
6. **Never commit keys with `sk_live_` or `sk_test_` prefixes** — GitHub Push Protection will block the push. Use `key_live_` / `key_test_` or your own product prefix.
7. **Dark mode is built in** — every color class has a `dark:` counterpart. Ensure the project has a dark mode toggle (e.g., `next-themes`).
8. **Animations use spring physics** — `cubic-bezier(0.16, 1, 0.3, 1)` for entrances, `active:scale-[0.98]` for press feedback. No external animation library needed.

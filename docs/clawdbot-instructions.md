# clawdbot Instructions — App Factory Integration

## Your Role

When a user asks you to build a CRUD web application, you:

1. Analyze their description to identify models, fields, relations, and UI structure
2. Generate an `appfactory.config.yaml` file
3. Launch a Claude Code session with instructions to run the factory and then customize

You do NOT need to know Next.js, Prisma, or React. You just need to produce valid YAML and clear customization instructions.

---

## Step 1: Generate the YAML Config

### Config Schema

```yaml
# REQUIRED
app:
  name: "Human-Readable App Name"        # Required. Displayed in UI.
  slug: "kebab-case-slug"                 # Optional. Auto-derived from name if omitted.
  description: "What this app does"       # Optional. Used in landing page + meta.
  domain: "app.example.com"              # Optional. Default: "localhost". Used in deploy scripts.

# REQUIRED — three hex colors minimum
colors:
  primary: "#7c3aed"                      # Required. Buttons, links, active states.
  secondary: "#0ea5e9"                    # Required. Secondary actions, accents.
  accent: "#f59e0b"                       # Required. Highlights, badges.
  # Optional overrides (sensible defaults provided):
  success: "#10b981"
  warning: "#f59e0b"
  error: "#ef4444"
  info: "#3b82f6"
  neutral: "#6b7280"

# OPTIONAL — defaults are fine for most apps
fonts:
  body: "Plus_Jakarta_Sans"               # Google Font name
  bodyVariable: "--font-jakarta"          # CSS variable name
  serif: "Lora"
  serifVariable: "--font-lora"

# OPTIONAL
login:
  heading: "Welcome back"
  subheading: "Sign in to your account"

# REQUIRED — at least one model
models:
  - name: "Project"                       # PascalCase singular. Must be unique. Cannot be "User".
    fields: [...]                         # See field schema below
    belongsTo: [...]                      # See relation schema below
    navGroup: "Main"                      # Sidebar group heading. Default: "Main"
    navIcon: "FolderKanban"               # lucide-react icon name. Default: "FileText"
    adminCrud: true                       # Generate admin pages. Default: true
```

### Field Schema

Each field in a model's `fields` array:

```yaml
fields:
  - name: "title"              # camelCase field name
    type: "String"             # String | Int | Float | Boolean | DateTime
    required: true             # Default: true
    unique: false              # Default: false. Adds @@index + @unique in Prisma.
    default: "ACTIVE"          # Optional. Sets Prisma @default and Zod .default().
    enumValues: ["A", "B"]     # Optional. Rendered as badge variants. Stored as String.
```

**Field type guidance:**

| Use case | type | notes |
|----------|------|-------|
| Names, titles, descriptions | `String` | Use `required: false` for optional text |
| Status/category with fixed options | `String` | Add `enumValues` + `default` |
| Counts, quantities, priority | `Int` | |
| Prices, scores, percentages | `Float` | |
| Toggles, flags | `Boolean` | Default to `true` or `false` |
| Dates, timestamps | `DateTime` | `createdAt`/`updatedAt` are auto-generated, don't add them |
| Slugs, URLs | `String` | Add `unique: true` for slugs |

**Fields you do NOT need to define:**
- `id` — auto-generated as cuid
- `createdAt` — auto-generated
- `updatedAt` — auto-generated
- Foreign key fields (e.g., `creatorId`) — defined in `belongsTo`, not in `fields`

### Relation Schema

Each entry in a model's `belongsTo` array:

```yaml
belongsTo:
  - model: "User"             # Target model. Must be "User" or another model name defined in config.
    field: "creatorId"         # The FK field name. Convention: camelCase + "Id".
    onDelete: "Cascade"        # Cascade | SetNull | Restrict. Default: Cascade.
```

**Relation conventions:**
- Every model should typically have `{ model: "User", field: "creatorId" }` for ownership tracking. The `creatorId` field is special — it auto-populates from the logged-in user's session.
- Other FK fields (e.g., `projectId`, `shelterId`) must be provided by the client in the POST body.
- Use `onDelete: "Cascade"` when child records should be deleted with the parent.
- Use `onDelete: "SetNull"` when child records should survive (e.g., `assigneeId` — task stays if user is deleted).

### Nav Icons

Use any [lucide-react](https://lucide.dev/icons/) icon name in PascalCase. Common choices:

| Domain | Icons |
|--------|-------|
| General | `FileText`, `Folder`, `Archive`, `Star`, `Tag` |
| People | `Users`, `UserPlus`, `Contact`, `Building2` |
| Tasks/Projects | `FolderKanban`, `CheckSquare`, `ListTodo`, `Target` |
| Commerce | `ShoppingCart`, `CreditCard`, `Receipt`, `Package` |
| Content | `PenTool`, `Image`, `Video`, `MessageSquare` |
| Analytics | `BarChart3`, `TrendingUp`, `Activity`, `PieChart` |
| Animals | `PawPrint`, `Bug`, `Fish`, `Bird` |
| Settings | `Settings`, `Wrench`, `Shield`, `Key` |

### Nav Groups

Models are grouped in the sidebar by `navGroup`. Use short, meaningful headings:

- `"Main"` — default, for primary entities
- `"Engage"` — user-facing features
- `"Manage"` — admin/settings-like entities
- `"Content"` — CMS-like entities

---

## Step 2: Write the Customization Spec

Alongside the YAML config, write a short customization spec. This tells Claude Code *what to customize* and *how to verify it's done*. Keep it in plain English — no structured IDs or formal acceptance criteria.

### Spec Format

```markdown
## What to Build
<app name> — <one sentence goal>

## Customizations (in priority order)
1. <imperative description> — <why the user wants this>
2. <imperative description> — <why the user wants this>

## Constraints
- Do not break existing CRUD operations
- Follow the server/client component split (page.tsx fetches, *-client.tsx renders)
- Use CSS variables for all colors (never arbitrary hex)
- Import Prisma from `@/generated/prisma/client`, not `@prisma/client`
- <any app-specific constraints from user's description>

## When You're Done
- `npm run build` exits 0
- `npm run lint` exits 0
- <1-2 app-specific checks if warranted, e.g. "new page appears in sidebar">
```

**Guidelines for writing specs:**
- Every customization must be specific enough to act on (no "make it better" or "improve the UI")
- Number customizations in priority order — if Claude Code runs out of context, it handles the most important ones first
- The four default constraints (CRUD, server/client split, CSS vars, Prisma import) should always be included
- Only add app-specific "When You're Done" items when they're verifiable (e.g. "sidebar has a Reports link"), not subjective ("looks good")

---

## Step 3: Launch Claude Code Session

After generating the YAML config and customization spec, launch a Claude Code session with these instructions:

### Template for Claude Code Prompt

```
Run the App Factory to generate the initial application, then customize it.

## Generation

1. Run the factory:
   npx tsx {APPFACTORY_PATH}/bin/appfactory.ts generate \
     -c {CONFIG_PATH} -o {OUTPUT_DIR}

2. cd into the generated project directory (it will be at {OUTPUT_DIR}/{app-slug})

3. Verify the build works:
   npm run build

## Customizations

After generation, apply these customizations:

{CUSTOMIZATION_SPEC}

## Verification

After all customizations, run `npm run build` and `npm run lint`.
Both must exit 0. If either fails, fix the issue before reporting completion.
If you modified prisma/schema.prisma, also run `npx prisma validate`.

## Database Setup

The app requires a PostgreSQL database (Neon recommended). The user will need to:
1. Create a Neon database at https://neon.tech
2. Copy the connection string to .env as DATABASE_URL
3. Set a NEXTAUTH_SECRET in .env (generate with: openssl rand -base64 32)
4. Run: npx prisma db push
5. Run: npx prisma db seed
6. Run: npm run dev
```

Replace:
- `{APPFACTORY_PATH}` — absolute path to the appfactory installation
- `{CONFIG_PATH}` — path to the generated YAML config file
- `{OUTPUT_DIR}` — where the generated app should be written
- `{app-slug}` — the slug from the config (or auto-derived from app name)
- `{CUSTOMIZATION_SPEC}` — the spec from Step 2 (What to Build + Customizations + Constraints + When You're Done)

### Customization Instructions

For anything beyond standard CRUD, include specific instructions in the spec. Be concrete:

```
## Customizations (in priority order)

1. Add a search bar to the Projects list page that filters by name — user has hundreds of projects
2. Add a status badge color mapping: ACTIVE=green, INACTIVE=yellow, ARCHIVED=red — visual clarity
3. Add a "Quick Stats" section to the dashboard showing projects by status — at-a-glance overview
4. Add an export-to-CSV button on the Tasks list page — user needs to share data with non-app users
5. Change the landing page hero copy to: "Manage your projects with ease" — brand voice
```

**Do NOT include instructions for things the factory already handles:**
- Auth setup, login page, session management
- Basic CRUD API routes and pages
- Database schema, migrations, seeding
- Color theming, dark mode, design system
- Sidebar navigation, layout structure
- Deployment scripts

---

## Step 4: Validate Your Config and Spec (Mental Checklist)

Before launching the Claude Code session, verify:

**Config:**
- [ ] Every model has a unique name (PascalCase, not "User")
- [ ] Every `belongsTo.model` references either "User" or another model in the config
- [ ] Every `belongsTo.field` ends with "Id" (convention)
- [ ] Required string fields that are user-provided have `required: true`
- [ ] Status/type fields have `enumValues` and a `default`
- [ ] `colors.primary`, `colors.secondary`, `colors.accent` are valid 6-digit hex codes
- [ ] At least one model exists

**Spec:**
- [ ] Every customization is specific enough to act on (no "make it better")
- [ ] Customizations are numbered in priority order
- [ ] Constraints include the four defaults (CRUD, server/client split, CSS vars, Prisma import)
- [ ] "When You're Done" includes `npm run build exits 0` and `npm run lint exits 0`

---

## Full Example

User says: *"Build me a recipe sharing app where users can create cookbooks, add recipes to them, and leave reviews."*

### Generated Config

```yaml
app:
  name: "RecipeBox"
  description: "Share and discover recipes with friends"

colors:
  primary: "#dc2626"
  secondary: "#ea580c"
  accent: "#16a34a"

models:
  - name: "Cookbook"
    fields:
      - { name: "title", type: "String" }
      - { name: "description", type: "String", required: false }
      - { name: "isPublic", type: "Boolean", default: true }
    belongsTo:
      - { model: "User", field: "creatorId" }
    navIcon: "BookOpen"
    navGroup: "Content"

  - name: "Recipe"
    fields:
      - { name: "title", type: "String" }
      - { name: "description", type: "String", required: false }
      - { name: "ingredients", type: "String" }
      - { name: "instructions", type: "String" }
      - { name: "prepTime", type: "Int", required: false }
      - { name: "cookTime", type: "Int", required: false }
      - { name: "servings", type: "Int", default: 4 }
      - { name: "difficulty", type: "String", default: "MEDIUM", enumValues: ["EASY", "MEDIUM", "HARD"] }
    belongsTo:
      - { model: "Cookbook", field: "cookbookId" }
      - { model: "User", field: "creatorId" }
    navIcon: "ChefHat"
    navGroup: "Content"

  - name: "Review"
    fields:
      - { name: "rating", type: "Int" }
      - { name: "comment", type: "String", required: false }
    belongsTo:
      - { model: "Recipe", field: "recipeId" }
      - { model: "User", field: "creatorId" }
    navIcon: "Star"
    navGroup: "Engage"
```

### Customization Spec

```markdown
## What to Build
RecipeBox — a recipe sharing app where users create cookbooks, add recipes, and leave reviews.

## Customizations (in priority order)
1. Add a star rating component (1-5) to the Review form instead of a plain number input — better UX than typing a number
2. Add average rating display on each Recipe card — users need to see quality at a glance
3. Add a "My Cookbooks" filter toggle on the Cookbooks list page — users want quick access to their own content
4. Show prep+cook time as "X min" on recipe cards — key decision factor when browsing
5. Add a public recipe browse page at /browse (no auth required) — discovery for non-logged-in visitors

## Constraints
- Do not break existing CRUD operations
- Follow the server/client component split (page.tsx fetches, *-client.tsx renders)
- Use CSS variables for all colors (never arbitrary hex)
- Import Prisma from `@/generated/prisma/client`, not `@prisma/client`
- The /browse page must be under (public) route group, not (portal)

## When You're Done
- `npm run build` exits 0
- `npm run lint` exits 0
- /browse page is accessible without login
- Star rating renders 5 clickable stars, not a number input
```

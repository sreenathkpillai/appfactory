# Feature Catalog Format

## Directory Structure

```
features/
├── auth-login/
│   ├── feature.json          # Feature manifest
│   ├── variants/
│   │   ├── variant.json      # Array of variant entries
│   │   ├── email-password-basic.tsx
│   │   ├── social-oauth.tsx
│   │   └── hybrid.tsx
│   ├── skins/
│   │   ├── skin.json         # Array of skin entries
│   │   ├── glassmorphism.tsx
│   │   └── split-screen.tsx
│   └── server/               # Backend code (auth.ts, middleware, prisma)
├── dashboard/
├── landing-page/
├── design-system/
├── sidebar-nav/
└── crud-model/
```

## feature.json Fields

```json
{
  "id": "auth-login",
  "name": "Authentication Login",
  "category": "auth | page | layout | ui | data",
  "description": "...",
  "useCases": ["..."],
  "requires": ["design-system"],
  "enhances": [],
  "conflicts": [],
  "hasVariants": true,
  "hasSkins": true,
  "multi": false,
  "parameters": {}
}
```

Key fields for selection:
- `category` — what kind of feature (auth, page, layout, ui, data)
- `useCases` — when to select this feature
- `requires` — auto-included dependencies
- `conflicts` — cannot be combined with these features

## variant.json Entry Fields

```json
{
  "id": "email-password-basic",
  "file": "email-password-basic.tsx",
  "description": "Classic email + password login form",
  "whenToUse": "When the app needs simple credential-based auth",
  "capabilities": ["email-login", "password-validation", "remember-me"],
  "complexity": "simple | moderate | complex",
  "dependencies": ["bcryptjs"],
  "testIds": ["login-form", "email-input", "password-input"]
}
```

Key fields for selection:
- `whenToUse` — match this against requirements
- `capabilities` — specific features this variant provides
- `complexity` — prefer simpler when requirements don't demand more

## skin.json Entry Fields

```json
{
  "id": "glassmorphism",
  "file": "glassmorphism.tsx",
  "description": "Frosted glass card on gradient background",
  "mood": "modern | playful | corporate | luxury | minimal",
  "style": "glassmorphism | flat | neumorphism | editorial",
  "bestFor": ["SaaS", "tech startups"],
  "colorTokensUsed": ["--color-primary-500"],
  "compatibleWith": ["email-password-basic", "social-oauth"]
}
```

Key fields for selection:
- `mood` — match against brand tone
- `style` — match against design direction
- `bestFor` — match against industry/use case
- `compatibleWith` — must include the selected variant ID

## Compose YAML Output Format

```yaml
app:
  name: "Client App Name"
  slug: "client-app-name"
  description: "..."

colors:
  primary: "#6366f1"
  secondary: "#8b5cf6"
  tertiary: "#f59e0b"

features:
  - feature: auth-login
    variant: email-password-basic
    skin: glassmorphism
  - feature: dashboard
    variant: stats-grid
    skin: glassmorphism
  - feature: landing-page
    variant: hero-centered
    skin: glassmorphism
  - feature: design-system
    variant: button-gradient
  - feature: sidebar-nav
    variant: sidebar-collapsible
```

Required features for any app: `design-system`, `sidebar-nav` (auto-added by resolver if missing).

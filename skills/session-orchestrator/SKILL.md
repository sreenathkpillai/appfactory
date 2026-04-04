---
name: session-orchestrator
description: Orchestrate a full client session from pre-meeting preparation through live feature assembly to post-meeting deployment. Use when starting a client session, preparing for a stakeholder meeting, or running the full App Factory pipeline from conversation to deployed prototype.
---

# Session Orchestrator

Manage the full client lifecycle: prepare before the meeting, assemble features during the conversation, and deploy the prototype afterward.

## Phase 1: Pre-Meeting

### 1. Load or Create Client Context

Check for `.context/clients/<client-slug>/brand.md`.

- If missing, invoke the `brand-research` skill with whatever client info is available (company name, URL, industry)
- If present, read it and confirm brand colors, typography, and tone are populated

### 2. Verify Feature Catalog Readiness

Scan `features/*/feature.json` for coverage against the likely feature set for this client's industry.

- If major gaps exist (missing auth, dashboard, or landing features), invoke `library-growth` to fill them before the meeting
- Log readiness status to `.context/meetings/<meeting-slug>.md`

### 3. Prepare Meeting Template

Create `.context/meetings/<meeting-slug>.md` with:

```markdown
# Meeting: <Client Name> -- <Date>

## Client
- Slug: <client-slug>
- Brand: .context/clients/<client-slug>/brand.md
- Industry: <industry>

## Requirements (fill during meeting)
- [ ] Core features needed
- [ ] User roles
- [ ] Integrations
- [ ] Design preferences

## Selected Features
(populated during meeting)

## Compose Config
(generated post-meeting)
```

## Phase 2: During Meeting

### 1. Listen for Requirements

Invoke the `meeting-listener` skill to watch `.context/meetings/` for transcript updates.

As requirements surface from the conversation:

- Map each requirement to a feature + variant from the catalog
- Add selections to the "Selected Features" section of the meeting doc
- Flag any requirements that have no matching feature (potential `feature-research` trigger)

### 2. Confirm Selections

Present each feature/variant selection to the operator (Steve or Sree) for confirmation before adding to the compose config. Include:

- Feature name and variant
- Skin recommendation based on client brand
- Any configuration options (e.g., OAuth providers for auth)

### 3. Handle Gaps

If a requirement has no matching feature or variant:

- Note it in the meeting doc under a "Gaps" section
- If the meeting allows time, invoke `feature-research` for quick research
- Otherwise, mark as post-meeting follow-up

## Phase 3: Post-Meeting

### 1. Generate Compose Config

Build the final config at `.context/compose/<client-slug>.yaml` from the confirmed selections. Include:

- App metadata (name, slug, description, domain)
- Brand colors from client context
- Selected features with their variants and skins
- Model definitions derived from requirements

### 2. Assemble the Application

Run the assembler:

```bash
npx tsx bin/appfactory.ts compose -c .context/compose/<client-slug>.yaml -o ./output
```

### 3. Verify Build

```bash
cd output/<app-slug> && pnpm install && pnpm run build
```

Build must exit 0. If it fails, diagnose and fix -- do not ship a broken prototype.

### 4. Deploy

If a deployment target is configured for the client:

1. Run the deploy script or push to the configured hosting provider
2. Verify the deployed URL responds with HTTP 200
3. Record the live URL in `.context/clients/<client-slug>/deployment.md`

### 5. Share

Output the deployed URL and a summary of what was built:

- Features included
- Tech stack
- Default credentials
- Next steps for the client

## File Locations

| Purpose | Path |
|---------|------|
| Client brand | `.context/clients/<client-slug>/brand.md` |
| Meeting notes | `.context/meetings/<meeting-slug>.md` |
| Compose config | `.context/compose/<client-slug>.yaml` |
| Build output | `./output/<app-slug>/` |
| Deployment info | `.context/clients/<client-slug>/deployment.md` |

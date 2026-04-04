---
name: meeting-listener
description: Watch `.context/meetings/` for transcript files from Plaude AI, extract feature requirements from client conversations, and trigger the feature selection and assembly pipeline. Use when meeting transcripts appear, Plaude drops output, conversation summaries are provided, or a client call needs to be processed into an App Factory compose config.
---

# Meeting Listener

Monitor `.context/meetings/` for Plaude AI transcripts, extract feature requirements from client conversations, and drive them through brand research, feature selection, and assembly.

## Process

1. **Read the transcript.** Open the file from `.context/meetings/<meeting-slug>.md`. Parse the frontmatter for client name, date, and attendees. See [references/transcript-format.md](references/transcript-format.md) for the expected structure.

2. **Extract requirements.** Scan the transcript for feature signals. Look for:
   - Authentication needs ("log in", "sign up", "SSO", "roles", "permissions")
   - Page/view requests ("dashboard", "landing page", "admin panel", "settings")
   - Data models ("we need to track X", "a list of Y", "users can create Z")
   - Integrations ("email notifications", "analytics", "payments")
   - Brand/style cues ("modern", "clean", "enterprise", "playful")

   Produce a structured list of extracted requirements with the transcript line reference for each.

3. **Resolve brand context.** Check if `.context/clients/<client-slug>/brand.md` exists.
   - If it exists, read it for colors, typography, and brand direction.
   - If it does not exist, invoke the `brand-research` skill with the client name and any brand cues from the transcript.

4. **Invoke feature selection.** Call the `feature-selector` skill with:
   - The extracted requirements list
   - The brand context (from step 3)
   - The client slug (derived from the meeting frontmatter)

   The feature-selector writes the compose config to `.context/compose/<client-slug>.yaml`.

5. **Handle transcript updates.** If the transcript file is updated mid-meeting with new content:
   - Re-read the file.
   - Diff against previously extracted requirements.
   - If new requirements are found, re-invoke the `feature-selector` skill with the full updated list.
   - Log what changed in `.context/meetings/<meeting-slug>-changelog.md`.

6. **Finalize and assemble.** When the meeting ends (indicated by an `## End` section or user confirmation):
   - Verify the compose config at `.context/compose/<client-slug>.yaml` is complete.
   - Optionally run the assembler: `npx tsx bin/appfactory.ts compose -c .context/compose/<client-slug>.yaml -o ./output`
   - Report what was generated and any features that had no library match.

## Requirement Extraction Patterns

| Transcript Signal | Extracted Requirement |
|---|---|
| "log in", "email and password", "authentication" | `auth` feature |
| "dashboard", "overview", "stats", "analytics" | `dashboard` feature |
| "landing page", "homepage", "marketing page" | `landing` feature |
| "roles", "admin", "permissions", "access control" | `role-based-access` feature |
| "list of X", "manage Y", "CRUD for Z" | Data model + `crud` feature |
| "sidebar", "navigation" | `sidebar-nav` feature (auto-included) |

## File Conventions

- Transcripts: `.context/meetings/<meeting-slug>.md`
- Brand briefs: `.context/clients/<client-slug>/brand.md`
- Compose configs: `.context/compose/<client-slug>.yaml`
- Change logs: `.context/meetings/<meeting-slug>-changelog.md`

## Verification

After producing the compose config:
1. Confirm every extracted requirement maps to at least one feature in the config.
2. Flag any client request that has no matching feature in the library.
3. Validate the compose YAML can be read by the assembler (dry-run if available).

# Transcript Format

Plaude AI drops meeting transcripts into `.context/meetings/` as Markdown files. This document defines the expected format.

## File Naming

`<meeting-slug>.md` -- lowercase, hyphenated. Derived from the meeting title.

Examples: `acme-kickoff.md`, `globex-requirements-review.md`, `initech-follow-up.md`

## Structure

```markdown
# Meeting: <Title>
**Date:** YYYY-MM-DD
**Client:** <Client Name>
**Attendees:** <comma-separated names with role annotations>

## Transcript
[HH:MM] Speaker: Content of what was said...
[HH:MM] Speaker: More content...

## End
Meeting concluded at HH:MM.
```

## Frontmatter Fields

| Field | Required | Description |
|---|---|---|
| Title | Yes | After `# Meeting:` on line 1 |
| Date | Yes | ISO date format (YYYY-MM-DD) |
| Client | Yes | Client or company name. Used to derive `<client-slug>` |
| Attendees | Yes | Comma-separated. Optionally annotate roles: `John (client)`, `Steve (internal)` |

## Transcript Lines

Each line follows the pattern:

```
[HH:MM] Speaker: What they said
```

- **Timestamp** is `[HH:MM]` in 24-hour format, representing minutes into the meeting (not wall-clock time).
- **Speaker** is a first name or identifier, matching one of the attendees.
- **Content** is the transcribed speech. May span multiple sentences but stays on one line.

## Optional Sections

- `## Action Items` -- Plaude may append a summary of action items after the transcript.
- `## End` -- Signals the meeting is complete. The meeting-listener skill uses this to trigger finalization.
- `## Notes` -- Freeform notes added by attendees or Plaude.

## Example

```markdown
# Meeting: Acme Corp Kickoff
**Date:** 2026-04-04
**Client:** Acme Corp
**Attendees:** Steve (internal), Sree (internal), John (client), Maria (client)

## Transcript
[00:02] Steve: Thanks for joining. Let's talk about what you need for the platform.
[00:05] John: We need a way for our team to log in with email and password.
[00:08] Maria: And we'd want different access levels -- admins vs regular users.
[00:12] Steve: So email/password auth with role-based access. Got it.
[00:13] John: Yes, and we'd want a dashboard showing key metrics for our operations.
[00:18] Sree: Any preference on the look and feel?
[00:20] Maria: Modern and clean. We're a tech company, not a bank.
[00:25] John: We also need to track projects -- each project has a name, status, and assigned team members.
[00:31] Steve: So a projects model with CRUD operations and a relation to users.
[00:33] John: Exactly. And a landing page for when people first visit the site.

## Action Items
- Auth with email/password and roles
- Dashboard with metrics
- Projects model (name, status, assignee)
- Landing page

## End
Meeting concluded at 00:40.
```

## Deriving the Client Slug

Convert the **Client** field to a slug:
1. Lowercase the name.
2. Replace spaces and special characters with hyphens.
3. Remove consecutive hyphens.

`Acme Corp` becomes `acme-corp`. `O'Reilly Media` becomes `oreilly-media`.

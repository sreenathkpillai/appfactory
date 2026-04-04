# RDL Cycle 3: Auth Login Variants

**Date:** 2026-04-04
**Status:** Complete

## Research Brief
Written to `.context/research/auth-login/brief.md` — covers:
- Passkey adoption (15B accounts), identifier-first as dominant pattern
- 5 variant recommendations with when-to-use
- UX best practices checklist
- WCAG 3.3.8 accessibility requirements
- Micro-interaction specs with durations

## Variants Built

| Variant | Lines | Aesthetic | Key Features |
|---------|-------|-----------|--------------|
| email-password.tsx | 251 | Split-screen luxury | Gradient mesh brand panel, animated blob drift, shimmer loading, shake on error, CheckCircle success animation |
| social-oauth.tsx | 231 | Dark cinematic | Zinc-950 bg, dot-grid pattern, glass card, brand-accurate Google/GitHub/Apple SVGs, per-provider loading state |
| magic-link.tsx | 238 | Warm editorial | Amber-50 bg, grain texture overlay, 3-step flow (email → OTP → success), 6-box OTP with auto-advance + paste, 30s resend countdown |

## Design Quality
- All use `@phosphor-icons/react` (EnvelopeSimple, Lock, Eye, PaperPlaneTilt, CheckCircle, ArrowLeft)
- Spring physics (`cubic-bezier(0.16, 1, 0.3, 1)`) on all interactions
- Full dark mode with tinted backgrounds
- Accessible: labels, aria-describedby, aria-invalid, role="alert", focus-visible rings
- No banned fonts, no hardcoded hex, no AI cliches

## Infrastructure
- variant.json updated with email-password and magic-link entries
- Research brief archived at .context/research/auth-login/brief.md

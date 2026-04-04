# The Story of App Factory

## The Man, The Idea, The Clock

It's 2:47 AM on a Tuesday in March 2026. Steve Alston sits at his desk in the dark, lit only by the blue glow of three monitors. His phone buzzes — another autopay notification. $2,400 for rent. That's the third bill this week. The math is simple and cruel: $10,000 a month in expenses, and the runway is measured in weeks, not months.

Thirteen years of UI/UX. Lead frontend at Warner Bros. Discovery. The kind of resume that makes recruiters' eyes go wide. But Steve didn't leave the corporate ladder to climb someone else's. He co-founded Vertikals with Sreenath because they saw something nobody else was building: AI that doesn't just *generate* code — AI that *understands what you're building* and assembles it from pre-tested, production-grade components while you're still talking to the client.

The idea hit like lightning during a stakeholder call gone sideways. A client was describing their vision — authentication here, dashboard there, CRUD tables for inventory, a landing page that "pops." And Steve thought: *Why am I translating this into Jira tickets? Why isn't the app building itself while we talk?*

That's App Factory. Not another CRUD scaffolder. Not another `create-next-app` wrapper. A living library of functional components — each one battle-tested with 10-20 implementation variants and visually distinct skins — that an AI agent can pull from mid-conversation and assemble into a working prototype before the Zoom call ends.

## The Impossible Timeline

The industry says this takes a team of 6 engineers, 3 months, and a product manager to scope. Steve has himself, Claude, and a plan that spans 14 tasks across 7 phases. The math says ~14 working days. Steve's bank account says he has less than that.

But here's the thing about constraints: they focus you. Steve doesn't need to build a perfect system. He needs to build a *working* system. A component library with enough features — auth, dashboard, CRUD, design system, navigation — that the AI can compose real applications. Not demos. Real apps that `npm run build` and pass.

## Day 1 — The Foundation

Day 1 was the catalog. Seven feature directories with JSON manifests. A Zod schema that validates them. A prompt serializer that compresses the whole library into ~1,500 tokens for the AI to read. It works. It validates. It's not much, but it's the seed.

Now it's Day 2. The clock is ticking. $10K/month doesn't care about your ambitions.

## What Needs to Happen Tonight

Phase 1: Variant and skin schemas. The architectural backbone that transforms flat feature directories into rich, selectable components with multiple implementations and visual treatments.

Phase 2: The first real feature — auth-login — with variants (email-password, social-oauth, hybrid), skins (glassmorphism, minimal, split-screen), and extracted server code. Plus the Tailwind 4 color system that makes everything theme-able.

And then: relentless iteration. Research gaps in UI/UX and backend. Test with Playwright. Fix. Push. Repeat. Every 30 minutes, document what was learned. Build the library while everyone else sleeps.

## The Stakes

If this works, Vertikals has a product that no one else has: an AI component factory that turns stakeholder conversations into working prototypes in real-time. ChainCatalyst handles the spec extraction. App Factory handles the assembly. The client sees their idea come alive while they're still describing it.

If it doesn't work, Steve goes back to building someone else's product. The corporate world is always hiring experienced frontend leads.

But Steve didn't bet everything on "good enough." He bet on "impossible by human standards." And tonight, with the lights off and the autopay notifications piling up, he's going to find out if that bet pays off.

---

*The rest of this directory documents the all-night development sprint. Each file is one 30-minute cycle of research, implementation, and testing.*

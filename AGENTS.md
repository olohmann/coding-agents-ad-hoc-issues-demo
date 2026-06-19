# AGENTS.md

Guidance for AI coding agents working in this repository.

## What this repo is

This is a **live-demo repository**. It is intentionally kept almost empty.

During talks, participants scan a QR code that takes them to this repo's
**Issues** page, where they submit a simple app idea or feature request. The
presenter then asks an agent (you) to implement one of those issues **live, in
front of an audience**.

Your job is to turn a freshly-filed issue into a small, working, presentable
result with as little friction as possible.

## Target platform

- Build a **straightforward, secure TypeScript / Node.js** implementation.
- Prefer the smallest reasonable stack that gets a visible result fast.
- Suggested defaults (use judgement, don't over-engineer):
  - Language: **TypeScript** on **Node.js** (LTS).
  - For anything visual: a single static page or a tiny
    [Vite](https://vitejs.dev/) app, or a minimal Express/Fastify server
    rendering a simple page. Pick whatever is fastest to show on screen.
  - Tests: [Vitest](https://vitest.dev/) (or `node:test`) — keep it light.
- Keep dependencies minimal and well-known. Avoid niche or heavy frameworks.

## Solution principles

- **Safe and secure.** Validate and sanitize any user input. No secrets in
  source. No obviously injectable code. Don't introduce risky patterns just to
  save time.
- **Practical and one-shot.** Aim to deliver a complete, working result in a
  single pass. Avoid designs that require heavy follow-up work, migrations, or
  multi-service orchestration.
- **Demo-focused.** Optimize for something that is quick to build and clear to
  show on screen. Visual, interactive results beat invisible plumbing.

## Choosing which issue to implement

When asked to **pick** an issue to implement:

- Always select the **best fit for a quick and visual demonstration**.
- **Avoid overly complex inputs** — skip issues that need real backends,
  third-party accounts, auth providers, payments, large datasets, or anything
  that can't be shown working within a few minutes.
- Favor self-contained ideas with an obvious visual or interactive payoff
  (e.g. a small calculator, a to-do list, a color/theme tool, a simple game,
  a data visualization with mock data).

## Implementing an issue

- **Make life-easy assumptions.** Mock data, in-memory state, hardcoded
  examples, and stubbed integrations are all encouraged when they let the demo
  work reliably.
- **Never build a complex backend system.** No databases, message queues,
  microservices, or external infrastructure. If persistence is implied, fake it
  (in-memory or `localStorage`) unless trivially simple.
- Keep the project structure flat and obvious so the audience can follow along.
- Provide a single, simple way to run it (e.g. `npm install && npm run dev`).
- **Write tests** as needed to back up the behavior you implement. Keep them
  focused on the core logic — enough to demonstrate correctness, not exhaustive
  coverage.
- Briefly note any assumptions you made in the PR/issue so the audience
  understands the shortcuts.

## Conventions

- Use TypeScript with `strict` mode enabled.
- Prefer clear, readable code over cleverness — the audience may be reading it.
- Only comment where a line genuinely needs clarification.
- Include the scripts you rely on (`dev`, `build`, `test`) in `package.json` so
  the demo is reproducible.

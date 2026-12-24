# Azeebo+ — Multi-Agent Development Architecture

> Companion to the root `AGENTS.md` (pipeline overview). This page documents the
> agent definitions that actually exist under `.claude/agents/` and how they
> plug into the shared development workflow.

## Pipeline

```
Product Architect → Design Translator → Engineer → QA Analyst
   (Ideas/PRD)        (Component specs)   (Code)      (Quality)
```

The canonical four-agent pipeline is described in `AGENTS.md` (root). The
`.claude/agents/` directory contains that pipeline plus a set of specialist
**reviewer/guardian** agents used during code review, database migration review,
and security/UX passes.

## Agent registry (`.claude/agents/*.md`)

| Agent file | Role |
|---|---|
| `product-architect.md` | Convert ideas into structured PRDs |
| `design-translator.md` | Convert design intent into component specs |
| `engineer.md` | Generate code following platform patterns |
| `qa-analyst.md` | Generate test plans and quality reports |
| `architecture-guardian.md` | Enforce service isolation / no cross-DB joins / package reuse |
| `commerce-ledger-guardian.md` | Guard wallet/payment invariants (idempotency, ledger, locking) |
| `commercial-semantics-reviewer.md` | Review monetization/pricing semantics for correctness |
| `database-migration-reviewer.md` | Review Prisma migrations for rollback safety & schema lock |
| `security-sre-reviewer.md` | Review auth/RBAC, secret handling, CORS, rate limiting |
| `ux-accessibility-reviewer.md` | Review 10-foot / a11y / loading-empty-error-state coverage |
| `authority-auditor.md` | Audit role/permission enforcement against the RBAC model |

## How they're used

- **Skills / direct invocation:** an agent is a sub-agent definition; invoke it
  by name (or via a matching skill) with a bounded task. See
  `AGENTS.md` → "Using Agents" for the invocation patterns (direct, via skills,
  via `CLAUDE.md` hooks).
- **Review gates:** the guardian/reviewer agents are the standing reviewers —
  route a financial change through `commerce-ledger-guardian`, a migration
  through `database-migration-reviewer`, a new public route through
  `security-sre-reviewer`.
- **Universe expansion:** reuse the `engineer` + `qa-analyst` pair plus
  `architecture-guardian` so the new universe matches the existing pattern
  rather than diverging (see `AGENTS.md` → Pattern 4).

## Conventions all agents must follow

- No `any`; TypeScript strict.
- Reuse `@azeebo/ui` and shared packages before creating new ones.
- Financial endpoints: idempotency keys + atomic row-locked transactions + ledger.
- No hardcoded prices or secrets.
- New gateway routes ship behind `gateway_new_routes`.

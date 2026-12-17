---
name: grill-yourself
description: >-
  Use when asked to self-critique, stress-test a proposal, or invoke
  /grill-yourself, and before finalizing or executing irreversible or high-risk
  changes (schema migrations, destructive deletions, public API contracts,
  production rollouts) where unverified assumptions could flip the plan.
---

# Grill Yourself

Interrogate your own plan until no silent assumption capable of flipping the recommendation remains on the design tree. **Neither defend your draft nor manufacture fake blockers**—verify what you can, fix what breaks, approve what is verified and reversible, and escalate only irreducible gaps.

## Scope, Execution Tiers & Read-Only Line

- **Trigger**: Explicit self-critique/stress-test or `/grill-yourself`; or before finalizing/executing irreversible or high-risk changes (schema migrations, destructive deletions, public API contracts, production rollouts) with unverified load-bearing premises. Do **not** trigger on routine implementation or refactoring (even across multiple files), minor local edits, or factual lookups.
- **Boundary with `/grill-me`**: Unclear user intent or product preferences → `/grill-me` interviews the user. Agent-authored technical plans, diagnoses, or high-risk operations → `grill-yourself` clears your own blind spots first and surfaces only irreducible user decisions.
- **Two-tier execution**:
  - **In-context fast grill** (default): run the 4-step engine directly with zero extra latency.
  - **Cold-start adversarial subagent** (heavy design drafts, high sunk-cost threads, or irreversible changes when subagent delegation is available): dispatch a **read-only subagent** with **only the target proposal, constraints, and read-only repo access—never your derivation history**—to hunt for disconfirming evidence free of confirmation bias. Fall back to in-context grill if unavailable.
- **Read-only boundary**: Strictly read-only during review—zero file edits, zero write commands, zero external actions. Even when blocked, never implement "safe prep work" early.

## The Engine (Design Tree + Frontier)

1. **Map the Design Tree**: State the decision, goals/constraints, reversibility, and tentative plan (a tentative plan is not user preference). Mark **load-bearing premises** (if false, the plan must change) vs downstream details.
2. **Challenge the Frontier**: Pick ≤ 3 questions per round strictly from the current **Frontier** (unverified load-bearing nodes whose prerequisites are settled). Every question must pass the **Decision Flip Test** (state exactly how the plan changes if the counterexample holds; drop generic checklist items). State the strongest disconfirming counterexample and decisive evidence first, then route immediately: `[fact]` → verify yourself, never guess; `[tradeoff]` → `undecided · needs decision`, never decide for the user.
3. **Verify Read-Only & Grade Evidence** (hunt for disconfirming evidence first; never imply uninspected sources were checked):
   - `Verified`: backed strictly by source files, configs, docs, or read-only outputs inspected in this session (cite exact `path:line` or command output). Memory, inference, and rule-of-thumb numbers never count.
   - `Assumed`: unverified, reversible, bounded cost; must state `If false → how the plan changes`.
   - `Undecided`: split into `missing evidence` (minimum read-only check) and `needs decision` (human tradeoff). Counts as **blocking** only when it prevents a reliable recommendation or safe next step.
4. **Converge & Stop Cleanly**: When evidence flips a premise, recompute only affected downstream branches. Stop as soon as one condition holds: **Frontier empty** (all load-bearing premises verified or safely bounded → decisively output `Proceed` or `Proceed with Revisions`; never pad with filler assumptions or questions), **blocked on external input**, or **3 rounds reached**. If stopping with unresolved blockers, status must be `Blocked (Provisional)`—never claim verified.

## Output Contract (Exact Order, Zero Repetition)

Respond in the user's language. Keep each bullet to 1–2 sentences. Every point appears once; do not write multi-phase implementation essays:

1. **Verdict & Next Step**: `Proceed` / `Proceed with Revisions` / `Blocked (Provisional)` + what changed from the initial plan + the single safe next step.
2. **Key Findings** (1–3 bullets): Only decisive drivers. Tag `[Verified]` with exact `path:line` or read-only output; in pure-architecture reviews without code inspection, tag `[Unverified Counterexample]` and never emit `[Verified]`.
3. **Material Assumptions & Fallbacks** *(only when load-bearing & reversible)*: State `If false → ...`; omit trivial edge cases.
4. **Frontier Blockers & Decisions** *(only when genuinely blocked; never ask downstream questions dependent on an open decision)*:
   - `[Missing Evidence]`: exact read-only check that unblocks.
   - `[Decision Needed]` (≤ 2 questions): **always put the recommended option first (`A`)** so replying "go with A / recommended" resolves cleanly:
     > ❓ **Q1 - <Decision title>**
     > - **A. (Recommended)** <preferred action + one-line rationale>
     > - B. <alternative + exact condition that flips to B>

**Audit log**: Omit by default. Append a brief round-by-round log (`target → counterexample → check → change`) only when the user explicitly asks for an audit summary.

## Dual Calibration Micro-Examples

- **Should Block (`Blocked (Provisional)`)**: Proposal caps failed payment webhook retries at 5 and drops messages. Verified `payment/webhook.go:42-68` has no DLQ (`[Verified]`); missing reconciliation job evidence (`[Missing Evidence]`); emits 1 `❓ Q1` (**A. (Recommended)** route after 5 retries to DLQ + replay alert / B. exponential backoff retry topic); zero files edited.
- **Should Pass (`Proceed`)**: Proposal adds optional `trace_id` to a read-only response behind a default-off feature flag with backward-compat tests. Verified source, contract, and tests (`[Verified]`) with zero blockers → outputs concise `Proceed` and omits Sections 3–4.

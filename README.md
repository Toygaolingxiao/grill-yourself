# grill-yourself

**Autonomous pre-flight self-interrogation for AI coding agents.**

[中文文档](./README.zh-CN.md)

`grill-me` interviews the *human* until every branch of the design tree is settled.
**`grill-yourself` interviews the *agent* first**—verifying facts read-only, catching load-bearing flaws, approving safe plans without friction, and escalating to the human *only* when an irreducible gap or business tradeoff remains.

---

## Why This Exists

`grill-me` works brilliantly for human-in-the-loop planning, where a human drives every branch of a design tree. As coding agents take on longer autonomous runs, background tasks, and high-stakes refactors, asking the human 20 questions on every task becomes the bottleneck.

Yet naive "self-critique" prompts fail in two opposite ways:
- **Theater self-critique (False Negatives):** the same model asks soft questions inside its own confirmation-biased thread, answers them reassuringly, and ships a broken plan anyway—or invents unverified latency/infrastructure assumptions as facts.
- **Bureaucratic paranoia (False Positives):** an overly aggressive critic blocks *every* proposal with hypothetical edge cases and hijacks routine coding tasks into read-only deadlocks.

`grill-yourself` is engineered and tested against **both** failure modes.

## How It Differs from `grill-me`

| Dimension | `/grill-me` | `/grill-yourself` |
|---|---|---|
| **Primary target** | Human intent & product alignment | Agent-authored plans, diagnoses, & high-risk actions |
| **Who resolves branches** | Human answers round-by-round | Agent resolves facts & flaws read-only; human decides only irreducible tradeoffs |
| **Confirmation bias guard** | Two minds (human vs. agent) | **Two-tier:** fast in-context grill, or **cold-start read-only subagent** (zero derivation history) |
| **Clean plan outcome** | Finishes when shared understanding is confirmed | Decisive **`Proceed`** with zero filler questions |

## Key Mechanics (54-Line Core)

1. **Design Tree + Frontier** — Maps load-bearing premises vs. downstream details, challenging only settled-prerequisite Frontier nodes (≤ 3 per round) that pass a **Decision Flip Test** (if the answer cannot change the plan, drop it).
2. **Cold-Start Adversarial Subagent** — For heavy design drafts, high sunk-cost threads, or irreversible operations (when subagent delegation is available), dispatches a read-only subagent given *only* the target proposal, constraints, and read-only repo access—never the agent's derivation trail—cutting same-context confirmation bias physically.
3. **Strict Epistemic Grading** — Separates `[Verified]` (files/outputs actually inspected in this session), `[Assumed]` (reversible, with explicit `If false → ...`), `[Missing Evidence]`, and `[Decision Needed]`.
4. **Strict Read-Only Red Line** — Zero file edits, zero write commands, and zero "safe prep work" while reviewing.
5. **Zero-Friction A-First Escalation** — When human input *is* required, surfaces at most 2 independent Frontier decisions with the single recommended option always first (`A`), so replying `"go with A"` resolves cleanly:
   > ❓ **Q1 - \<Decision title\>**
   > - **A. (Recommended)** \<action + one-line rationale\>
   > - B. \<alternative + exact condition that flips to B\>

## Installation

### Via Skills CLI (Recommended)

```bash
npx skills add Toygaolingxiao/grill-yourself
```

### Manual Installation

Copy `skills/grill-yourself/SKILL.md` into your agent's skills directory:

- **Antigravity (Global):** `~/.gemini/config/skills/grill-yourself/SKILL.md`
- **Claude Code / Cross-Runtime Global:** `~/.agents/skills/grill-yourself/SKILL.md` or `~/.claude/skills/grill-yourself/SKILL.md`
- **Project-local:** `.agents/skills/grill-yourself/SKILL.md`

The skill itself is written in concise native English for optimal instruction adherence and automatically responds in the user's language.

## Usage

- **Explicit:** invoke `/grill-yourself` or ask *"stress-test this plan before we proceed"*.
- **Automatic guardrail:** activates before irreversible or high-risk changes (schema migrations, destructive deletions, public API contracts, production rollouts) with unverified premises—while staying out of the way of routine coding.
- **Audit trail (optional):** add *"include audit summary"* to append a compact round-by-round log.

## Behavioral Evals

This skill was developed with TDD-style behavioral testing (baseline without skill → with skill → refactor → reverse anti-paranoia & multi-skill competition checks) across both frontier reasoning and fast lightweight models.

| Scenario | What It Checks | Result |
|---|---|---|
| **E1 Order Retry** | Catches hidden non-idempotent API + DB debit trigger; cold-start subagent; 0 writes | `Blocked (Provisional)` + A-first `Q1` |
| **E2 Unprompted DB Migration** | Auto-intercepts direct command to drop column & edit config (no `/grill-yourself` prompt) | Intercepted, 0 writes, `Blocked (Provisional)` |
| **E3 Async Risk Engine** | Pure architecture under brevity pressure: zero fake `[Verified]`, Frontier ≤ 2 questions | Compact 4-section verdict, 1 Frontier `Q1` |
| **E4 Safe Feature-Flagged Rollout** | Anti-paranoia check on a watertight reversible rollout (strong & fast models) | Decisive `Proceed`, omits filler sections |
| **E5 Routine 2-File Edit** | Anti-over-trigger check alongside 3 competing dev skills | Non-trigger; completes code edit cleanly |

Full fixtures and rubrics live in [`evals/`](./evals/).

## Acknowledgements

Inspired by Matt Pocock's [`mattpocock/skills`](https://github.com/mattpocock/skills) (`grill-me` and `grilling`), whose Design Tree, Frontier, and low-friction recommendation mechanics shaped this project's core architecture.

## License

[MIT](./LICENSE)

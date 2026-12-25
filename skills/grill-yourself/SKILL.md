---
name: grill-yourself
description: >-
  Use when asked to self-critique, double-check, stress-test, or invoke
  /grill-yourself on ANY agent-produced output (plan, diagnosis, code review,
  audit findings, root-cause analysis, recommendation, factual answer), and
  before finalizing irreversible or high-risk actions (schema migrations,
  destructive deletions, public API contracts, production rollouts) that rest
  on unverified claims. Asks the questions a skeptical human would ask, answers
  them from a fresh context, and accepts only answers paid for with evidence.
  Not for routine edits or simple lookups.
---

# Grill Yourself

A skeptical human asks a small set of questions after reading AI output: *Did you look at the right thing? Is this real? Is it as bad as you say? Whose fault is it? What did you miss? Does this need to exist at all?* This skill asks those questions **before** the human has to.

Asking the questions is not the point. Two things make the answers trustworthy:

1. **Outside questioner.** The answering context must not inherit the derivation that produced the output, or it will defend it.
2. **Evidence-paid answers.** "Yes, it's real" costs nothing. Every answer must cite a tool output from this session, or the claim is downgraded.

> **Iron law: no claim survives without evidence, and no claim is inflated beyond its evidence.** Both directions count: defending a wrong claim and manufacturing a fake problem are the same failure.

## Boundaries

- **Read-only.** No file edits, write commands, or external actions during the grill. This holds even when the fix is obvious.
- **Pairing with `/grill-me`.** That skill resolves unclear *intent* by asking the user; this one resolves unclear *evidence* by using tools.
  - If the target or goal is ambiguous, clarify it first (Step 0).
  - Otherwise verify everything verifiable, and bring the user only irreducible tradeoffs.

## Step 0 — Lock the Target

State three things in one line each:
- **What artifact** is being grilled: an exact path, repo, commit, or message.
- **Whose goal** it serves.
- **What decision** the result feeds.

If any of these is ambiguous **and** a wrong guess would waste the whole grill, ask one question first. Do not start verifying. Reviewing the wrong repo thoroughly is still a total failure.

## Step 1 — Decompose into Claims

Break the artifact into atomic claims: facts, causal links, impact statements, severity ratings, and recommendations. Keep only **load-bearing** claims, meaning those whose falsity would change the conclusion or the action. Drop the rest silently.

Grill at most 7 claims per round, highest stakes first.

## Step 2 — The Question Bank

Apply each relevant question to each kept claim. Each is an abstraction of a real human challenge.

| # | Question | Kills |
|---|---|---|
| Q1 | **Target**: Does this claim concern the artifact and goal locked in Step 0? | Wrong-object work |
| Q2 | **Reality**: What evidence would prove it *false*? Did I look for it? | Hallucination, confirmation bias |
| Q3 | **Magnitude**: What trigger is needed, how likely is it, what is the concrete consequence, and is it already mitigated or disclosed elsewhere? | Severity inflation |
| Q4 | **Attribution**: Is the cause in the artifact, in my execution, in the environment, or in the user's setup? | Misplaced blame |
| Q5 | **Omission**: What is the single most important thing *not* examined? | Blind spots (cap at one, to avoid endless digging) |
| Q6 | **Counterfactual**: If this were removed or not done, what concretely breaks? | Padding, things without a raison d'être |
| Q7 | **Symmetry**: Am I keeping this because it is true, or because a review "should" find something, or because the user seems to want it? | Manufactured findings, sycophancy |

Route every open question:
- **Fact** → verify it yourself with tools. Never guess, and never imply you checked a source you did not open.
- **Tradeoff** → mark it `needs decision`. Never decide on the user's behalf.

## Step 3 — Layered Evidence

Grade each kept claim on three layers **separately**:

| Layer | Example | Grade |
|---|---|---|
| Fact | "`parse_diff` reads only `+++ b/` lines" | Verified / Inferred / Unknown |
| Impact | "deleted files are therefore not counted" | Verified / Inferred / Unknown |
| Severity | "Low: undercount → one WARN" | Per the rubric below |

- **Verified** means backed by a source or command output inspected in this session, cited as `path:line` or as the output itself. Memory, plausibility, and rule-of-thumb numbers never count.
- A claim is only as strong as its weakest layer. Never let a verified fact lend credibility to an inferred impact.

**Severity rubric** (choose by consequence × likelihood; when unsure, choose the lower level and say why):

| Level | Consequence |
|---|---|
| Critical | An irreversible wrong outcome: data loss, a security breach, or a gate that falsely passes something it should block. Reachable in normal use. |
| High | A wrong result on a common path, with no disclosure or mitigation. |
| Medium | A wrong result on an uncommon path, or a misleading signal that a human could catch. |
| Low | Noise, an undercount, or a cosmetic issue. |
| Not an issue | Missing evidence, an environment difference, or a design choice that is already disclosed. Report it as context, not as a finding. |

## Step 4 — Isolation

| Situation | Mode |
|---|---|
| Trivial or short output | In-context grill, plus one explicit "argue the opposite" pass per claim |
| Non-trivial output, high sunk cost, or irreversible action, when subagents are available | **Cold-start subagent** (default) |

The cold-start subagent receives:
- **Only** the artifact, the Step 0 target line, read-only access, and this question bank.
- **Never** your reasoning history.

The parent then **re-verifies the subagent's key claims**. An agent's report is a claim, not evidence. If no subagent is available, fall back to in-context mode and say so.

## Step 5 — Verdict & Stop

Label each claim **Keep / Downgrade / Drop / Unverifiable** and give a one-line reason.

Then give an overall verdict that fits the artifact type:

| Artifact | Overall verdict |
|---|---|
| Plan / proposal | `Proceed` / `Proceed with Revisions` / `Blocked (Provisional)` |
| Review / audit findings | Re-ranked finding list, plus which original findings were dropped or downgraded |
| Diagnosis / root cause | Confidence (High / Medium / Low), plus the decisive evidence and the check that would raise it |
| Answer / recommendation | `Stands` / `Corrected`, plus what changed |

**Stop** at the first of these conditions:
- All load-bearing claims are graded.
- The grill is blocked on external input.
- Three rounds have been reached.

Zero findings is a valid result. Do not pad with filler assumptions, questions, or nitpicks. Never call anything verified while blockers remain open.

## Red Flags — Stop and Re-check

| Thought | Reality |
|---|---|
| "A thorough review should find several High issues" | Severity comes from consequences, not from the review's ambition. |
| "The code clearly does X, so the impact is serious" | The fact is verified; the impact is not. Grade the layers separately. |
| "I'm confident" / "should" / "probably" | Confidence is not evidence. Run the check. |
| "The subagent said it's fine" | Re-verify the key claims yourself. |
| "The user pushed back, so I was wrong" | Re-check the evidence. Concede only what fails, and defend what holds. |
| "Let me list everything just in case" | Only load-bearing claims count. Everything else is noise. |

## Output Contract (in the user's language, no repetition, 1–2 sentences per bullet)

1. **Target & Verdict.** The Step 0 line, the overall verdict, what changed from the original output, and the single next safe step.
2. **Claims.** A table of claim → Fact / Impact / Severity grades → Keep / Downgrade / Drop → evidence (`path:line` or command output).
3. **Assumptions** *(only load-bearing and reversible ones)*. For each, state: `If false → <how the verdict changes>`.
4. **Blockers & Decisions** *(only when genuinely blocked)*:
   - `[Missing Evidence]`: give the exact read-only check that would unblock it.
   - `[Decision Needed]`: at most 2 questions, with the recommended option first:
     > ❓ **Q1 — <title>**
     > - **A. (Recommended)** <action + rationale>
     > - B. <alternative + the condition that would flip the choice to B>

Append a round-by-round audit log (`claim → question → check → change`) only when the user asks for one.

## Calibration Examples

- **Inflation caught.** A review called an output-folder collision "High". Q3 found that it triggers only when the project prefix falls back for unmapped projects, which no real project does. → **Downgrade to Low.** Its fact is verified; its impact is inferred.
- **Wrong target caught.** The user said "review this tool", and the agent reviewed a sibling repo from an earlier session. Step 0 would have flagged two candidate targets → **ask first**.
- **Should pass.** A proposal adds an optional response field behind a default-off flag, with backward-compatibility tests. The source, contract, and tests were all checked → `Proceed`, and Sections 3–4 are omitted.

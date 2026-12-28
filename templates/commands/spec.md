---
description: Write a decision-based spec for a tier 2 or 3 change and wait for approval
argument-hint: <what to build>
---

Write a spec for: $ARGUMENTS

Don't edit code. Use plan mode if it's available. If the request already reads like a spec, or says
it's approved, it's your first draft: do every step anyway. Approving a task doesn't skip the critic.

1. **Understand it.** Read the relevant docs, settled decisions, `docs/learnings.md` and code. A
   lesson there about this area is a constraint on the plan. A decision that names a
   deleted spec can be read from git history (see `AGENTS.md`). Check assumptions against the
   real system, not just the files.
2. **Pick the tier** using `AGENTS.md`, and say why. A tier 1 change doesn't need a spec: say so and stop.
3. **Name the systems.** Which cards in `docs/systems/` does this touch, and what is each set to? A
   change that trips a tripwire counts as teach-me for that card.
4. **Write the spec** in this shape, kept short:

   ```markdown
   # <Title>

   **Tier:** 2 or 3, and why
   **Systems:** <card> (<setting>), …
   **Why:** the problem and who it affects, stated in full

   ## Decisions
   ### <Decision>
   - **Options:** what was considered
   - **Chosen:** which, and why
   - **Still uncertain:** what we don't know yet

   ## How it could go wrong
   For each teach-me system: the two or three realistic failures, and what catches each.

   ## Changes
   Each file, and what changes in it.

   ## Testing
   What proves it works, including each card's program checks, and what can't be checked here.

   **Flows** (only if the change shows on screen): each thing a person does with it, as numbered
   steps from a starting screen, and what they should see at the end. Name screens and controls
   by their ids in the feature map (`docs/features/`), and list under Changes the area file of
   any screen or control this adds, moves, renames or removes. Each flow gets a browser
   test, where the project has a browser test runner, and is walked in the review.

   ## Owner steps
   Anything the owner has to do, in order. Include migration and deploy order.
   ```

5. **Tier 3 only:** run the `spec-critic` subagent and wait for its report. Check its findings, fix
   the spec for the ones that hold up, and report which you rejected and why. If a fix changed a
   chosen option under Decisions or added a file to Changes, run the critic once more on the new
   spec. If that second report also forces a redesign, don't run it a third time: take both
   reports to the owner.
6. **Save it** as `docs/specs/YYYY-MM-DD_short-name.md`. If it describes an unfixed security hole, keep
   it in chat instead.
7. **Stop and walk the owner through it.** Teach-me decisions one at a time; everything else as one
   question sheet with a recommendation for each. Wait for approval before writing code.

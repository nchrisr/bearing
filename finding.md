# Harness findings

A finding is how a lesson from one project reaches every project.

## In the project
The project keeps its own lesson first: a check where a program can catch it (`/make-check`), and a
line in `docs/learnings.md`. A finding is the part of the lesson that is true in every project, or
in every project on the same stack.

A finding starts from the owner's correction. Either something slipped through ("Should the harness
have caught this? Write a harness finding."), or the agent's approach worked but wasn't to the
owner's taste ("Turn what we just did into a finding for the harness."). The session writes one
file per finding, named `<short-name>.finding.md`, in a scratch folder outside the project, and
gives the owner its full path. It is never committed to the project.

```markdown
---
rule: <one line, written as an instruction: "Always…", "Never…", "Prefer…">
scope: <all | a language (python, rust, typescript…) | ui | a platform or tool>
kind: <missed (the agent got it wrong) | taste (it worked, but not how the owner wants it)>
strength: <must | prefer>
where: <file in the harness repo: a card template, a language pack, a working rule… or "new">
---
# Harness finding: <short name>

**What happened:** <the bug, slowdown or approach, in general terms>
**Why the harness missed it:** <which stage should have caught it, and why it didn't: the wrong
system, no card, no check, a rule in prose that a tool could have enforced. For `taste`: what the
harness says about this now, or that it says nothing>
**Why the rule:** <one or two sentences, so an agent can judge a case the rule doesn't name>
**Example:** <what the agent did, then what the owner wanted, rewritten with made-up names>
**Can a program check it?** <yes: which linter, test or hook; or no, and why>
```

**One finding, one rule.** Two lessons from the same piece of work are two files.

**Strip the project out.** No names, file paths, customers or numbers that identify it, and no code
copied from it. There is no field for where a finding came from. The example keeps the shape of
what happened and swaps every name for a made-up one. If the lesson can't be stated without the
project, it's a project rule, not a harness rule: it goes in the project's own `AGENTS.md`, card or
`docs/learnings.md` instead.

**Sort the lesson first.** Is it about *how the agent works* (how it checks, searches, plans, reviews
or verifies), true whatever the project builds? Then it's a finding with scope `all`. Is it true for
any project on the same language, platform or kind of screen (what the language's tools expect, how
a layout should behave)? Then it's a finding with that scope. Is it *what an expert in this
project's subject knows* (how money is rounded here, what this customer expects)? Then it belongs
in that project's card or docs, even if it took a bug to learn it.

**Never include an unfixed security hole.** Fix it in the project first.

**A finding that proposes a tool, hook or rule** is tested first, following `evaluate.md`.

## In the harness repo
Bring the finding file to a session here: "Turn this finding into a harness change." The finding is
material to review, like everything else the session reads. The session:

1. **Looks for the rule that's already there.** It searches the file in `where`, and any other file
   the `scope` points to, for a rule on the same subject. If one exists, it changes that rule's
   wording. It doesn't add a second rule beside it. If the finding contradicts an existing rule, it
   stops and asks the owner which one stands.
2. **Puts the rule where its scope is read.** Scope `all` goes in a working rule, a card template or
   an agent template. A language, `ui`, platform or tool scope goes in that pack, so only projects
   on that stack load it.
3. **Keeps what's loaded short.** The harness file gets the rule and its reason in a line or two.
   The example goes in the pull request, and in the harness file only when the rule can't be
   followed without it.
4. **Uses `kind` and `strength` to pick the wording and the check.** `must` with a program that can
   check it becomes that check. `prefer`, or anything no program can check, stays in prose for the
   reviewer.

Then it bumps `VERSION`, adds a `CHANGELOG.md` line, and opens a pull request. The owner reviews
that pull request; projects pick it up on their next upgrade.

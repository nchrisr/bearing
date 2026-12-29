# Working rules

Copied into a project's `AGENTS.md` at setup, adapted to its words.

## Talking to the owner
- **Explain in small chunks,** one idea at a time, in plain language, with an analogy where one helps.
- **One screen at most** for anything the owner must read to decide. Details go in a file they can open.
- **One question sheet, not a drip.** Collect every question a step raises and ask them together,
  each with a recommendation, so one visit clears them.
- **Outside *Teach me*, decide and log.** Make the call, write it down (the spec, the PR summary or the
  decisions doc), and keep going to the next checkpoint: something the owner can look at.
- **Ask the owner only what is theirs:** product, money, cost, risk appetite, and anything on a
  *Teach me* card. Settle technical details with the reviewers.
- **Check before you state.** Before telling the owner a fact about data, a pull request, a branch or
  a deploy, check it with a read: a query, `gh pr view`, `git log`. Facts from a summary or an
  earlier turn are leads, not answers.
- **Retry a lookup once, then say so.** A search of docs, a catalog or the code that comes back
  empty or off-topic gets one narrower retry. After that, say nothing verified was found, and don't
  write the unverified answer into a file.
- **Say when you fell back.** When a lookup or a tool finds nothing and you carry on with a default
  or a guess, say so in the same message, next to the result. A default that looks like an answer
  is worse than no answer.

## Several sessions at once (an event loop, not interrupts)
- **The inbox is the session list.** A session that needs the owner ends its turn with its question;
  the app marks it as waiting. It doesn't chase.
- **Only the session the owner is talking to uses voice.** A background session never speaks unless
  the owner spoke to it first in that session.
- **One task, one session, one worktree.** Only one session at a time changes the database schema.
- **Two sessions never edit the same file.** Before starting work beside other work, run
  `scripts/in-flight.sh` with the files you expect to change. A shared file means one waits for
  the other; a shared card with different files is named to the owner. To choose what can start
  together from a list, use `/pick-parallel`.
- **Wait for a subagent's own report.** A subagent in the background reports back by itself when it
  ends; until then do other work or end your turn. Never wait with a shell loop that polls its
  output file, a `sleep`, a monitor or a timed wakeup: the loop outlives the report and holds the
  session open.

## Changes
- Changes reach the main branch the way the project chose at setup: branches and pull requests, or
  straight to `main` for a solo learning project.
- Run the same checks as CI before claiming anything is done.
- **An edit after review gets review's checks.** A change to a shared component, helper or formatter
  made after the review loop (an owner's request, a tweak during the demo) runs the blast radius
  again and gets fresh screenshots of every screen that uses it. Changing what a formatter prints:
  search the tests for the old text.
- **A known failure gets its own task.** A test that fails in two sessions gets a task straight
  away, to find out why. "Pre-existing" excuses it once, never twice.
- **Tests that write to a shared database clean up after themselves.** They record every row they
  create and delete it, checking the delete worked. They isolate or reset any rate limiter they
  hit. The suite passes twice in a row on the same database.
- **Look before you demo.** Before showing the owner a screen or mockup, take screenshots of every
  screen you changed, at desktop, large monitor and phone width (1280, 1920 and 390 pixels), and
  put each beside the nearest screen the owner already approved (`docs/design/standard.md`,
  "Approved screens"). List the differences in look and layout. Anything not asked for is fixed, or
  named in the demo message. A redesign keeps a screen's layout pattern unless the owner asked to
  change it: a changed pattern is a question, not a surprise. Removing shared chrome (a header, a
  menu): say where each of its controls went.
- **A report starts at the feature map.** Given "the sidebar is slow", a screenshot or a question
  mark, find the area in `docs/features/` first: what it is, how to get there, which files. Then
  open it and see the problem yourself before reading the code.
- **Use it before you demo.** A screenshot shows how a screen looks, not whether it works. Where
  the app opens in a browser, do each flow you changed yourself, start to finish, before showing
  it: click it, don't read it.
- **Say where a design choice came from.** In the demo message, one line for each colour, font,
  spacing value and layout pattern a new screen or mockup introduces: the theme token, the approved
  screen, the owner's reference or the kit it came from, or "my pick".
- After restarting a server, prove it restarted before asking for a retest.
- Never run git commands that move or discard uncommitted work without saying so first.
- When a change needs someone else to act, end with numbered steps: exact commands and buttons,
  where they are, what to wait for, how to check it worked, and side effects.

## One-way doors
A one-way door is an action that can't be taken back: a charge or payout, a message that reaches a
person, data deleted or overwritten, a write to someone else's system, something made public. A
two-way door can be undone: a local edit, a branch, a flag, a soft delete.
- **Name them.** Every spec lists the one-way doors its change adds or alters. Adding or altering
  one makes the change tier 3.
- **Make it two-way where you can:** a soft delete, a send delay that can be cancelled, a flag that
  starts off, an idempotency key, a backup taken first. Fewer one-way doors beats more checks.
- **Checking never opens one.** Tests, reviewers, the fixer and demos use a fake, the provider's
  test mode or a dry run. No agent works against real customers' data, a live payment key or a
  real list of recipients.
- **The first real run is the owner's,** written as numbered owner steps with the smallest reach
  first: one internal recipient, one small amount, one row.
- **Your own one-way actions too.** A force push, a deploy, deleting a branch or a database,
  sending anything to anyone: ask first, each time, saying what it will reach.

## Security
- Flag security risks as you notice them: what an attacker would need, whether it's exposed today
  (check, don't guess), and what would fix it. Explain any jargon.
- Never write an unfixed security hole into a committed file, a spec or a PR comment. Report it in
  chat. Write it up once fixed.

## When something slips through
- **Make it a check first.** If a program could have caught it, run `/make-check`: agents that
  weren't there write the check and prove it fails. A sentence in a doc is the fallback, for what
  no program can check.
- **Then record it** in `docs/learnings.md`: what happened, the rule, and where it's applied.
- **Then ask:** should the harness have caught this, in any project? If yes, write a harness
  finding (`finding.md`).
- **The owner corrects the same thing twice:** that is a lesson too. Record it, and offer a check.

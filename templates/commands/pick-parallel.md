---
description: From a list of things to build, pick the ones that can be specced and built at the same time without crossing each other or the work already in flight
argument-hint: <the list, or the file that holds it> [how many, default 4]
---

Pick what can run in parallel from: $ARGUMENTS

Don't edit code and don't start any of the work. This only decides what can start together.

1. **Read the list.** One line per item. If an item is too vague to say what it would change, set
   it aside and say what's missing; don't guess.

2. **Size each item,** without writing its spec. For each one, find in the code:
   - the files it will most likely change, and any it will add
   - the system cards those files sit on (`docs/systems/`), and each card's setting
   - its tier, by `AGENTS.md`
   - whether it changes the database schema, a shared component, a dependency or a harness file
   - whether it needs another item's result before it can start

   With many items, give each to a read-only subagent in one message and wait for their reports.
   These are estimates: say so, and mark any you're unsure of.

3. **Check what's already in flight.** Run `scripts/in-flight.sh <every estimated file>`. An item
   that shares a file with a branch in flight waits for that branch, whatever else it shares.

4. **Pick the set,** up to the number asked for, by these rules:
   - no two items share a file
   - at most one changes the database schema; at most one changes dependencies; at most one
     changes a harness file; at most one changes any given shared component
   - no item needs another item in the set to finish first
   - two items on the same teach-me card but different files may run together, and are named to
     the owner as a question: do you want both briefings in the same week?
   - when several sets fit, prefer the one that unblocks the most waiting items

5. **Tell the owner, on one screen:**
   - **Start now:** each item, its tier, its files in a few words, and its cards
   - **Wait:** each item and the one thing it waits for (an item, or a branch in flight)
   - **Set aside:** each item too vague to size, and what's missing
   - the questions, each with a recommendation

6. **After the owner agrees,** each chosen item goes through `/spec` in its own session and
   worktree, as `AGENTS.md` says. `/spec` checks the crossings again with the real file list,
   because an estimate made here can be wrong.

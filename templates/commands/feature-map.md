---
description: Build or refresh the feature map: how to get to everything a person can do in the app, each entry proven by getting there in a browser
argument-hint: [an area, or nothing for the whole app]
---

Build or refresh the feature map (`docs/features/`). Area: $ARGUMENTS

The map exists so that an agent that has to use the app can find things: before a screenshot,
before walking a flow, and when a report says only "the sidebar is slow". Its shape and rules are
in `docs/features/README.md`. This changes docs only: no code.

1. **List the areas from the screen.** Read the routes, the navigation and the screens in the code,
   and the map if there is one. Name each area the way a person using the app would. For one area
   given above, do only that one.

2. **Write or correct each area file** in the shape the README gives: what it's for, how to get
   there from the start screen, what it needs, how to find it, what a person can do there with how
   to trigger each thing, its shortcuts, its states, its main files and card. Mark every control
   that can't be taken back as "One-way". Take the words people use for it from issues, reports
   and the owner, not from component names.

3. **Prove it, with an agent that has only the map.** Open the app the way `AGENTS.md` says and
   prove it is up. Then start the `ui-walker` subagent in map-check mode, one per area in one
   message, each with only: the area file, the README's Start line, the address, and a new folder
   outside the repo for screenshots. It reports back by itself. If an agent with nothing but the
   entry can't get there, the entry is wrong, whatever the code says.
   If the app can't be opened in a browser, skip this step and set the README's "Last walked" to
   "from the code, not walked yet".

4. **Fix what the walk found.** Correct each entry the walker couldn't follow. A thing it found
   on screen that no entry lists gets an entry. An entry it couldn't reach for a reason outside
   the map (no sample data, a flag that's off) says "not reached" and why. A control with no name
   a person could read is not fixed here: list it for the owner as a task.

5. **Tell the owner,** in a few lines: the areas, how many entries were reached and how many
   weren't, what was added or removed, the controls with no readable name, and the screenshot
   folder. Set "Last walked" to today. Show the diff before anything is committed.

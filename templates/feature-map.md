# Feature map

How to get to everything a person can do in this app, written for an agent that has to open it and
use it. Read the area you need before taking a screenshot, walking a flow, or chasing a report like
"the sidebar is slow". It isn't loaded on every turn.

**Start:** <the command that opens the app, its address, and the test account to sign in with>
**Last walked:** <YYYY-MM-DD, by `/feature-map`> or "from the code, not walked yet"

| Area | File | What a person does there |
|---|---|---|
| <Cart> | `docs/features/<cart>.md` | <one line> |

## Writing an area file

One file per area, named as a person using the app would name it, not after a folder in the code.
Copy this shape:

```markdown
# <Area>

<Two or three lines: what it is for the person using it, and where it sits on screen.>

**Also called:** <the words people use in reports: "the sidebar", "the PR tab">
**Get there:** <from the start screen: the address, or the clicks in order>
**Needs:** <sample data, a signed-in test account, a flag; or nothing>
**Find it:** <the role and name of its landmark or heading>
**Code:** <its main files, each as a path in backticks>; card: <the system card, or none>
**Tests:** <the browser test that covers it, as a path in backticks, or "none yet">

## What you can do here
- **<short-id>:** <what it does, and how to do it: the control's role and visible name>.
  Shortcut: <keys, or none>. <"One-way: stop before this" if it can't be taken back.>

## States
- **Empty / loading / error / a lot of content:** <how to reach each, or "can't be reached here">
```

## Rules

- **From the screen, not from the code.** Describe what a person sees and does. The code paths are
  there so an agent can go from a report to the right file, not the other way round.
- **Find a control by its role and visible name.** Write a data attribute only where a control has
  no name a person could read, and treat that as something to fix.
- **Every entry is proven by getting there.** An entry nobody has reached in the running app says
  "not reached", with the reason. It never looks proven when it isn't.
- **Mark what can't be undone.** A control that charges, sends, deletes or publishes says
  "One-way", so a walk stops before it.
- **Short ids stay put.** A spec's Flows, a finding and a report name a thing by its id. Renaming
  one means searching for it first.
- **Keep it true.** A change that adds, moves, renames or removes a screen or a control updates
  its area file in the same change. `/feature-map` walks the whole map again.

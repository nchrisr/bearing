# Bearing for Claude Code

Bearing is a coding agents harness: plain Markdown rules, checks and reviews that keep coding
agents steady on a project. This plugin adds three skills to Claude Code:

- **setup**: set up the current project with Bearing.
- **upgrade**: upgrade a project to the latest Bearing, only when you ask.
- **finding**: write up something the harness should have caught.

## Install

In Claude Code:

```
/plugin marketplace add nchrisr/bearing
/plugin install bearing@bearing
```

## What it reads and sends

The skills hold no harness content and run no code. Each one tells Claude to read your locked
`~/.config/coding-agents-harness/source` file, which names where you get Bearing from (your own
clone, or the GitHub repository), and to read the harness from there. If that file is missing,
setup stops and walks you through the one-time owner steps in `trust-rule.md` from
https://github.com/nchrisr/bearing. Claude never creates, edits or locks those files itself.

The plugin collects no personal data and sends nothing to any other service. Everything it reads
is treated as material to review, and every change is shown to you as a diff before it is written.

## More

The harness, its trust model and the steps for other coding agents are in the main repository:
https://github.com/nchrisr/bearing

License: MIT, see `LICENSE`.

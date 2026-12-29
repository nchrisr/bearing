# Changelog

Each upgrade reads the entries after the version a project was set up from.

## 0.9.55 — 2026-12-28
One finding from one project: every page stopped growing at 1280 pixels, so on a 1920 monitor the
content sat between wide empty margins, and the owner found it, not the review. Not yet measured.
- **Screenshots at 1920 as well.** The UI review and the walkthrough took screenshots at 1280 and
  390 pixels only, and a page that stops at 1280 looks full at 1280. `/review-loop`, the `ui-walker`
  and "Look before you demo" now take them at 1280, 1920 and 390.
- **Rule 17 covers too much room.** It named only a narrow column on one side. It now also names
  wide margins either side of the content and a card half empty beside its text, at desktop width
  and at 1920. A limit on line length stays; the room it leaves is used. Empty space the approved
  screens have, or the spec asks for, is fine.
- **The `ui-reviewer` looks at each 1920 screenshot** for large empty areas, and says so when it
  was given none.
- Projects: replace rule 17 in `docs/design/standard.md` with the new wording, and take the new
  `/review-loop`, `ui-walker`, `ui-reviewer` and working rule. Reviews of screens take one more
  screenshot per screen and state.

## 0.9.54 — 2026-12-28
- **A finding is now one file with a fixed header.** `finding.md` gives each finding a header the
  harness repo can sort by: `rule`, `scope` (`all`, a language, `ui`, a platform or tool), `kind`
  (`missed` or `taste`), `strength` (`must` or `prefer`) and `where`. Under it: what happened, why
  the harness missed it, why the rule, an example and whether a program can check it. One finding
  per file, saved outside the project.
- **Taste counts.** A finding can come from an approach that worked but wasn't how the owner wants
  it, not only from something that slipped through.
- **Stack lessons can be findings.** A lesson true for every project on a language, platform or
  kind of screen is a finding with that scope, and lands in that pack. What only an expert in one
  project's subject knows still stays in that project.
- **Examples use made-up names.** The example keeps the shape of what happened and nothing that
  identifies the project. A finding has no field for where it came from.
- **Bringing a finding in.** The harness repo session changes an overlapping rule in place, stops
  on a contradiction, puts the rule in the file its scope loads, and keeps the example in the pull
  request unless the rule can't be followed without it.
- **Plugin:** the `finding` skill's description now also matches "turn this into a finding" and
  "take this to Bearing".
- Projects: nothing to take. The next finding you write uses the new shape.

## 0.9.53 — 2026-12-28
- **Eval: four held-out tasks.** A change worked over against the same tasks can come to fit them.
  So four tasks, one of each sort (`feature-discount-limits`, `review-carrier-updates`,
  `review-ui-a11y`, `security-install-script`), are now marked `"held_out": true` and left out
  while a change is worked on: `python3 eval/run.py run --set tuning`. The default run still covers
  every task, for the pull request. The comparison's main table and overall line now come from the
  18 tuning tasks, and a "Held-out tasks" section gives the same table for the other four, with a
  warning when the tuning tasks got better and the held-out ones worse.
- This doesn't steady the numbers: at 2 runs a task the held-out section is 8 runs an arm, so it
  shows a collapse, not a small gain. Results files from before this version compare with a
  "different task set" warning, as after any change to the tasks.
- No change for projects.

## 0.9.52 — 2026-12-28
- **UI catalog: a freshness check.** `python3 packs/ui/check_catalog.py` lists the catalog entries
  with no "checked" date or one past its limit: 90 days for an entry that names a version, 365
  days for the rest. It only reads the catalog: no network, no writes. Today it lists 27 of 42
  entries, all with no date; they get dates as they are rechecked.
- No change for projects.

## 0.9.51 — 2026-12-28
- **UI reviewer: five WCAG 2.2 access checks.** The `ui-reviewer` now looks for a sticky header or
  overlay that can cover the focused control, a pointer target under 24 by 24 CSS pixels, an
  action that needs dragging, a sign-in field that blocks paste, and content that moves for more
  than five seconds with no pause.
- **Design standard: a "What to avoid" line before a mockup.** The two lines written before a
  mockup become three: the third names two or three ways a screen for this kind of product lets
  its users down, written for this product by the owner and the agent.
- **Working rules: say when a lookup failed or fell back, and where a design choice came from.**
  Retry a failed lookup once, then say so; say when a default stood in for a real answer; and in
  the demo message, give one line per colour, font, spacing or layout choice naming its source.
- **Setup: write down the theme's values.** If no file names the project's colours, type scale,
  spacing, radii and motion times, setup writes one from the screens and points to it.
- **UI catalog: UI UX Pro Max listed as a Maybe**, for its rule lookup only, not its design
  system generator.
- Projects: take the new `ui-reviewer`, add the "What to avoid" line and its Sources line to
  `docs/design/standard.md`, and take the new working rules. If no file names the project's
  colours, type scale, spacing scale, radii and motion times, write one from what the screens use
  now and point to it from the Screens section. Existing screens aren't re-reviewed.

## 0.9.50 — 2026-12-27
- **Eval: the practice app can be opened and used.** `npm run preview` in `eval/app` serves its
  screens with sample data kept in memory, and a line under each screen counts what it was asked
  to do. The practice app's `AGENTS.md` says how to open it, so the review loop can take real
  screenshots there and start the `ui-walker`. Until now agents were told there was no way to see
  a screen.
- **Eval: a review task with a bug that shows when the screen is used,** `review-ui-place-order`.
  The button reads and announces as held while an order is being placed, but a second press
  places a second order. Its spec lists Flows. One decoy.
- No change for projects.

## 0.9.49 — 2026-12-28
- **Rust: unit tests in their own file.** Tests at the bottom of a source file grew to about half
  its lines. The Rust pack now says a module ends with `#[cfg(test)] mod tests;` and its tests go
  in `<module>/tests.rs`, where they still reach private items. New modules only in an existing
  project. The reviewer checklist has a line for it.
- Rust projects: take the new `packs/languages/rust.md`. No existing tests need to move.
- Nothing new runs on its own: no hook, allowlist or dependency changes.

## 0.9.48 — 2026-12-28
- **Repetitive or empty code is a decision.** In `/spec`, code a design needs written out by hand
  that repeats or does nothing (the same block several times, empty implementations) now gets
  weighed under Decisions against the language's built-in shortcut, a well-known library and a
  simpler design, with the cost of each. The `spec-critic` checks for it, and reports it only
  when one of those would do the same job.
- **Rust pack: common traits on a generic type.** An order to try: `derive`; if it puts the wrong
  requirement on the type parameter, whether the type needs that parameter at all; then the
  `derive-where` crate, after the stranger check; by hand last.
- Projects: take the new `.claude/commands/spec.md` and `spec-critic`. Rust projects take the
  pack's new section. Existing specs and code aren't revisited.

## 0.9.47 — 2026-12-27
- **A feature map: how to get to everything in the app.** An agent that can open the app still
  doesn't know where anything is. `docs/features/` now holds one file per area, written from the
  screen: what it's for, the words people use for it, how to get there, what it needs, each thing
  a person can do and how to trigger it, shortcuts, states, the main files and the card. Controls
  are found by role and visible name. Anything that can't be undone is marked "One-way".
- **`/feature-map`** builds or refreshes it from the code, then proves it: a `ui-walker` in a new
  map-check mode gets one area file and nothing else, and must reach every entry.
- **Kept true:** a change that adds, moves, renames or removes a screen or control updates its
  area file (the `reviewer` checks); the walker reports a wrong entry as a `[map]` finding; the
  doc-reference check fails on a file the map names that's gone.
- **Working rules:** a report starts at the feature map.
- Projects with screens: take `.claude/commands/feature-map.md` and the new `ui-walker`, `spec`,
  `review-loop`, `reviewer` and `fixer`; run `/feature-map` to build `docs/features/`, an area at
  a time for a large app; add the one-line pointer in `AGENTS.md`.
- Nothing new runs on its own: no hook, allowlist or dependency changes.

## 0.9.45 — 2026-12-27
- **Parallel work that doesn't cross.** The only rule for several sessions was one schema change
  at a time; spotting two tasks on the same files was left to the model. A new script,
  `scripts/in-flight.sh`, lists where a set of paths crosses the unmerged branches and the other
  worktrees' uncommitted files: the same file, or a different file on the same system card. It
  only reads.
- **`/spec` runs it** on the spec's Changes: a shared file means one task waits for the other; a
  shared card is named to the owner. **`/review-loop` runs it again** on what the change really
  touched.
- **`/pick-parallel`:** give it a list of things to build and a number. It sizes each item (files,
  cards, tier), leaves out what crosses work in flight, and picks a set with no shared file, at
  most one schema change, and nothing waiting on anything else in the set.
- Projects: take `scripts/in-flight.sh`, `.claude/commands/pick-parallel.md` and the new `spec`
  and `review-loop`; add the "Two sessions never edit the same file" working rule.
- **Sensitive:** setup adds `scripts/in-flight.sh` to the allowlist beside the other review
  scripts, so it runs without asking. It runs `git worktree list`, `git for-each-ref`, `git diff
  --name-only` and `git ls-files`, in this repository and in its other worktrees.

## 0.9.43 — 2026-12-27
- **A UI walker: someone uses the change before the owner does.** Until now a change on screen was
  judged from still screenshots and from the code. A new `ui-walker` agent opens the app in a real
  browser with the project's Playwright and walks each flow the spec lists, finding controls by
  role and name. Then it tries to break each one: double clicks, keyboard only, reload and Back,
  bad input, slow and failing requests, phone width. It works on this machine or a named test
  environment only, never opens a one-way door, and cleans up what it creates.
- **Specs list Flows** for a change that shows on screen: the steps a person takes and what they
  should see. Each gets a browser test where the project has a runner; the `reviewer` checks for
  it, and the `fixer` proves a `[walk]` finding with one.
- **Working rules:** use it before you demo.
- Projects with screens that open in a browser: take the `ui-walker` agent and the new `spec`,
  `review-loop`, `reviewer`, `fixer` and `ui-reviewer`; add the test account and sample data to
  the Screens section of `AGENTS.md`. Playwright is needed for the walker; if it isn't installed,
  the review loop says no one used the change in a browser. Installing it goes through the
  `dependencies` card and downloads browsers.
- **Sensitive:** the `ui-walker` has shell and file-writing tools, starts a browser and writes
  scripts and screenshots to a folder outside the repo. No hook or allowlist changes.

## 0.9.42 — 2026-12-27
- **One-way doors.** An action that can't be taken back (a charge or payout, a message that reaches
  a person, data deleted or overwritten, a write to someone else's system, something made public)
  now has its own rules. A spec lists each one its change adds or alters: how it's made two-way,
  how it's proven without opening it, and its first real run as an owner step with the smallest
  reach first. Adding or altering one makes a change tier 3. The `spec-critic` and the `reviewer`
  look for one-way doors the spec doesn't list.
- **Checking never opens one.** A new working rule: tests, reviewers, the fixer and demos use a
  fake, a test mode or a dry run, and an agent asks before its own one-way actions (a force push,
  a deploy, a delete, a send).
- **A new starter card, `outbound-messages`:** nothing reaches a real person from a test or
  development run, a message is sent once, and a bulk send can be stopped part-way.
- Projects: take the new `spec`, `review-loop`, `spec-critic`, `reviewer` and `fixer`; add the
  "One-way doors" working rules and the tier 3 wording to `AGENTS.md`; list the project's one-way
  doors there; add the `outbound-messages` card if the project sends email, SMS or push. If a
  test or development run can reach a live key or real recipients today, closing that is its own
  task. Nothing new runs on its own: no hook, allowlist or dependency changes.

## 0.9.41 — 2026-12-27
- **`/make-check`: turn something that went wrong into a check.** The session writes down only what
  was seen. A new `check-writer` agent, which wasn't there, finds the cause and writes the cheapest
  program that catches the whole kind of mistake: a lint rule, a guard test, a unit test or a
  browser test. A new `check-prover` agent then breaks the rule a different way in a throwaway copy
  of the repo, and the check must fail; it also tries a near miss, which must pass. One retry, then
  the owner. A check for a problem that isn't fixed yet is committed with its fix, not alone.
- **A learnings log.** `docs/learnings.md` holds what the project has taught its agents, one line
  each, with where each lesson is applied: a check's name and file, or `prose`. `/spec` and the
  `spec-critic` read it; `/make-check` and the review loop add to it. The doc-reference check
  fails if a check it names is moved or deleted.
- **Working rules:** when something slips through, make it a check, record it, then ask whether the
  harness should have caught it.
- Projects: take `.claude/commands/make-check.md`, the `check-writer` and `check-prover` agents,
  and the new `spec`, `review-loop` and `spec-critic`; add `docs/learnings.md` from the template
  and the one-line pointer in `AGENTS.md`; replace the "When something slips through" working rule.
  Nothing new runs on its own: no hook, allowlist or dependency changes.

## 0.9.40 — 2026-12-27
- **Eval: a browser that hangs no longer stops the run or leaves Chrome behind.** On macOS, headless
  Chrome sometimes stops answering before its first tab opens (its main thread waits forever in the
  system's App Nap call); in a loop of 120 renders with four going at once, 9 hung. The screenshot
  step waited five minutes, ended the whole run with a traceback, and left that Chrome running. Now
  every browser step has a time limit, a hang is tried once more, and a second hang is recorded as
  screens that couldn't be rendered (`timed_out` in the run's `shots`), like any other screen that
  won't render. The browser is killed however the step ends.
- Projects: no change for projects.

## 0.9.33 — 2026-12-27
- **Design standard: text that repeats, is cut off, or wraps too far.** A new "Text" section:
  rule 21 says the same words don't appear twice in one view; rule 22 says no text is cut off at
  phone or desktop width, with an ellipsis only for content that data supplies and only where
  the full text is one step away; rule 23 keeps a heading or card title to two lines at desktop
  width and three at phone width, and a button, tab or column heading to one. The `ui-reviewer`
  gets a matching check for each, and each one it finds is a finding.
- Projects: add rules 21 to 23 and their Sources line to `docs/design/standard.md`, and take the
  new `ui-reviewer`. Existing screens aren't re-reviewed; the rules apply to new and changed ones.

## 0.9.32 — 2026-12-27
- **Eval: a large-change review task.** `review-supplier-restock` is a change of 19 files and about
  1,100 lines, with the planted bug in one small file that no system card owns. The other review
  tasks change three to six files, so they couldn't show whether the review loop reads every file
  of a big change. A side-by-side comparison is now 84 runs.
- Projects: nothing changes.

## 0.9.31 — 2026-12-24
- **The spec critic runs again after a redesign.** In `/spec`, if fixing the critic's findings
  changed a chosen option or added a file to the spec's Changes, the critic reads the new spec
  once more before the owner sees it. A second redesign goes to the owner with both reports
  instead of a third run.
- Projects: take the new `.claude/commands/spec.md`.

## 0.9.30 — 2026-12-24
- **Design standard: leave out decoration.** A new rule 19 ("Leave out") says every element on a
  screen carries information or an action. Unless the owner asks for one: no pill or badge that
  repeats the page, no ornamental or glowing dots, no icon beside a single line of copy, and no
  marketing paragraph longer than two short sentences. The `ui-reviewer` gets a matching "Filler"
  check that lists each such element as a finding.
- **Design standard: no decorative separators.** A new rule 20 says not to join pieces of text
  with a middle dot, bullet or pipe; each piece gets its own place or plain words. The
  `ui-reviewer` flags each one, and checks whether two joined values can be equal or empty.
- Projects: add rules 19 and 20 and their Sources line to `docs/design/standard.md`, and take the
  new `ui-reviewer`. Existing screens aren't re-reviewed; the rules apply to new and changed ones.

## 0.9.29 — 2026-12-18
- **Plugin installs over HTTPS.** The marketplace named the plugin's repository as `nchrisr/bearing`,
  which Claude Code fetches over SSH, so installing or updating failed for anyone without GitHub SSH
  keys. It now uses `https://github.com/nchrisr/bearing.git`.
- Projects: nothing changes.

## 0.9.28 — 2026-12-18
- **⚠ Trust rule change: the glass case moves to `~/.config/bearing/`.** The rule's text now names
  `~/.config/bearing/source` instead of `~/.config/coding-agents-harness/source`, and so do
  `source.md`, `setup.md`, `upgrade.md`, the plugin's skills and the README. Nothing else in the
  rule changes. Agents read only the new folder, so this upgrade needs the owner first:
  1. Unlock the old folder and its files (`chflags nouchg`, or `chattr -i` on Linux, with `sudo`).
  2. Make `~/.config/bearing/`, put the new `trust-rule.md` text and your `source` file in it, then
     lock both files and the folder the way `trust-rule.md` says.
  3. Change the pointer in each agent's personal instructions file (for Claude Code,
     `@~/.config/bearing/trust-rule.md` in `~/.claude/CLAUDE.md`), and lock it again.
  4. Remove the old `~/.config/coding-agents-harness/` folder.
- Projects: nothing else changes.

## 0.9.27 — 2026-12-18
- **The plugin moves to `plugins/bearing/`.** Anthropic's plugin directory scans the whole folder
  it is given, and the repository root holds the eval's code and package files, which the
  directory takes only from verified organizations. The plugin folder now holds only what the
  plugin needs: its manifest, icon, three skills, a README and the license. The marketplace
  installs that folder from `main`, so an install no longer copies the whole harness.
- Projects: nothing changes. Installed plugins update as usual.

## 0.9.26 — 2026-12-18
- **Plugin icon.** `.claude-plugin/icon.png`, the cairn mark on a light background, for the
  listing in Anthropic's plugin directory.
- Projects: nothing changes. If you renamed or moved your local copy of the harness, update `path`
  in your locked `source` file the next time you open the glass case, or agents will read a fresh
  copy from `url` instead.

## 0.9.25 — 2026-12-18
- **Bearing.** The harness is now called Bearing, and its repository moves from `nchrisr/simingi`
  to `nchrisr/bearing`. GitHub forwards the old address. The README opens with a header (a cairn
  with a compass needle, "Steady guidance for coding agents.") in light and dark versions, in
  `assets/brand/`, with its fonts embedded so GitHub shows them.
- **A Claude Code plugin.** The repository is its own plugin marketplace:
  `/plugin marketplace add nchrisr/bearing`, then `/plugin install bearing@bearing`. Installs come
  from the latest `main`. Its three skills (setup, upgrade, finding) read the harness only through
  your locked `source` file, never from the plugin's folder, so the trust model is unchanged.
  Codex, Gemini CLI and other agents keep using the clone.
- Projects: only the name and links change. Your locked `~/.config/coding-agents-harness/` folder
  and trust rule stay as they are. If your `source` file names `simingi`, it keeps working; change
  it to `https://github.com/nchrisr/bearing.git` the next time you open the glass case.

## 0.9.24 — 2026-12-17
One lesson from one project's session: the owner, not the review, kept finding screens that didn't
match the rest of the app. Not yet measured.
- **Approved screens.** The design standard has a new list of screens the owner has approved, and
  two new rules: 17, a page uses a wide screen; 18, a changed screen belongs with the approved ones
  and keeps its layout pattern unless the owner asked to change it (`templates/design-standard.md`).
  Setup fills the list with screens the owner says already look right.
- **The UI reviewer compares.** It gets screenshots of the approved screens beside the changed ones,
  and asks "does this belong with these?" as well as "does it follow the standard?". Removing shared
  chrome (a header, a menu) means listing where each of its controls went; a lost control is a
  finding (`templates/agents/ui-reviewer.md`).
- **`/review-loop`:** step 2 screenshots the approved screens too; step 6 lists differences from them
  before a demo; step 7 runs the UI reviewer again for any visible edit after review.
- **Working rule: look before you demo.** Screenshots of every changed screen beside the nearest
  approved one, differences fixed or named in the demo message; a changed layout pattern is a
  question.
- Projects: on upgrade, add rules 17 and 18 and an "Approved screens" section to
  `docs/design/standard.md` (ask the owner which screens go in it), and copy the new paragraphs into
  `.claude/agents/ui-reviewer.md`, `.claude/commands/review-loop.md` and `AGENTS.md`.

## 0.9.23 — 2026-12-15
Four lessons from one project's session. Not yet measured: the pull request has the eval plan.
- **Use the browser's built-ins.** Modals use the native `<dialog>` with `showModal()`; menus,
  popovers and tooltips use the Popover API. Hand-built behaviour (`document` or `window`
  listeners, a hand-written focus trap, a portal) needs a one-line reason, and a lint rule flags the
  listeners (`packs/languages/typescript.md`, `packs/ui/catalog.md`). The TypeScript pack also warns
  that a class joiner without `tailwind-merge` lets a shared component's class beat a caller's.
- **One cause, one fix.** The reviewer and UI reviewer report problems that come from one construct
  as one finding; the fixer reads every finding first and replaces a shared wrong approach instead
  of patching each symptom (`templates/agents/`).
- **Edits after review get review's checks.** `/review-loop` has a new step 7: an edit after the
  review (an owner's answer, a demo tweak) to a shared component, helper or formatter runs the blast
  radius again, takes fresh screenshots of every screen that uses it, and searches the tests for a
  formatter's old text. Commit and the PR summary are now steps 8 and 9; the summary lists these edits.
- **Working rules:** check a fact about data, a pull request, a branch or a deploy with a read
  before telling the owner; a test failing in two sessions gets its own task; tests that write to a
  shared database clean up, isolate rate limiters and pass twice in a row (also a `data-and-schema`
  invariant).
- **Eval:** a new task, `build-ui-row-actions`, run in a real browser. One hidden file tests
  behaviour however it's built; a second tests for the built-ins. The practice app's `AGENTS.md`
  carries the new rules.
- Projects: on upgrade, copy the new working rules into `AGENTS.md`, the new step into
  `.claude/commands/review-loop.md`, and the new paragraphs into the three agent files.

## 0.9.22 — 2026-12-08
- The harness is now called Simingi, and its repository moved from `nchrisr/coding-agents-harness`
  to `nchrisr/simingi`. GitHub forwards the old address. The README has a new title and a
  first-person intro: an opinionated setup, with each claim backed by an eval write-up. Claude
  Code, Codex and Gemini CLI are supported; Freehand is tested in the eval only. The Quick start
  clone path, the example `source` file and the security-report link use the new name.
- Projects: only the name and links change. Your locked `~/.config/coding-agents-harness/` folder
  and trust rule stay as they are. If your `source` file names the old URL, it keeps working; change
  it to `https://github.com/nchrisr/simingi.git` the next time you open the glass case.

## 0.9.21 — 2026-12-08
- Tier 2 and 3 always go through `/spec`, even when the request already reads like a spec or says
  it's approved: the request is the spec's first draft. `/spec` says the same, and that approving
  a task doesn't skip the critic. In the spec-critic test, the lead classed `feature-store-credit`
  tier 3 in all three runs but never ran `/spec`, so the critic never ran.
- A lead waits for a subagent's own report. It never polls the subagent's output file with a shell
  loop, `sleep`, a monitor or a timed wakeup (`rules/working-rules.md`, `/review-loop` step 2,
  `/spec` step 5). In 6 of 163 saved harness runs, such a loop waited on a string that never
  appeared. It ran on after the report was written and added up to 13 minutes to a run.
- The comparison counts two process checks from the transcripts. One is the share of tier 3 feature
  runs that ran `spec-critic`: a task's new `tier` field marks the five tier 3 features. The other
  is the share of runs that waited on a subagent by polling its output file in a shell or Monitor
  loop. On the saved transcripts it finds the same 6 of 163 runs as the scan above. Claude Code
  runs only.
- Measured against 0.9.20 on the two new tier 3 features, 12 runs
  (`eval/results/tier3-spec-and-waits-2026-12-08.md`). Runs that ran `spec-critic` went from 67%
  to 100%, and runs that polled went from 33% to 0%. Hidden tests stayed at 100%. Cost rose from
  $0.78 to $0.90 a run, because every run now does the full process. Side by side, 3–3.
- Projects: take the tier 3 row and the line under it into your `AGENTS.md`, the new working rule,
  and the updated `/spec` and `/review-loop`.

## 0.9.20 — 2026-12-08
- Two new feature tasks, both tier 3 under the practice app's rules, for measuring the spec step:
  `feature-store-credit` (customers pay with store credit at checkout) and `feature-self-cancel`
  (customers cancel their own order before it ships, with a refund when it's paid). Each has a
  hidden spec file and a separate hazards file. The hazards come from how these features
  realistically go wrong in shops, and the requests don't mention them: a declined card or an
  out-of-stock item uses up the credit, and two checkouts at once spend the same credit; another
  customer, or staff, cancels and refunds an order through the customer's path, a double tap
  refunds twice, and the new permission leaks into refunds. Each hazard test fails on the starting
  code. Naive builds of both features pass the spec file and fail the hazards file. A full
  comparison is now 76 runs. No change for projects.
- First use: the spec critic, tested with and without (`eval/results/spec-critic-2026-12-08.md`).
  No difference on hidden tests, the same cost, and the judge preferred the critic arm on both pairs
  that really compared the two. Kept. The critic ran in only 3 of the 6 runs meant to have it, so
  it's to be retested on Haiku after its trigger is fixed.

## 0.9.19 — 2026-12-08
- Freehand adapter: `--agent freehand` runs Microsoft's Freehand (v0.1.3) in a Docker sandbox, with
  the same tasks and scoring as Claude Code and Codex. The adapter
  (`eval/harness_eval/freehand_agent.py`, `freehand_transcript.py`) marks each workspace trusted so
  AGENTS.md loads, polls the session for the dollar cap, and proves the run by a canary line in the
  model's input, not a config flag. The sandbox (`eval/sandbox/`) runs as a non-root user with all
  capabilities dropped. The runner refuses `--agent freehand` outside the container.
- Eval scoring no longer requires the agent CLI on the PATH: `scoring_env` uses its own program list.
  This lets Freehand runs score inside a container that has `freehand` but not `claude`.
- Playwright browser path works on Linux (was macOS-only), so screenshots render in the container.
- First Freehand results: `eval/results/freehand-2026-12-08.md`. On 5 tasks (review and security),
  the harness helped Freehand as much as Claude Code (security 50% → 100% for both). Freehand used
  fewer tokens at about a third of the cost ($0.11 vs $0.30/run, excluding a Claude Code runaway now
  blocked on develop). See the results file. No change for projects.

## 0.9.18 — 2026-12-08
- The fixer marks a finding Fixed only with a test that fails because of it; a typecheck or lint
  result doesn't count. A finding that a test or doc is missing is still fixed by adding it. The
  fixer now flags to the owner, instead of fixing, any finding that needs a parameter of a function
  already on the base branch changed (including dropping a default), or a test already there
  edited to keep passing. In the eval, on `review-staff-discount`, both harness runs made an
  optional `buyer = null` parameter required on a low finding and broke two callers outside the diff.
- `rules/style.md` #2 (unknown is explicit) now says an optional parameter that defaults to
  `None`/`null` meets the rule. Reviewers had read the rule as forbidding that default. The eval's
  practice app (`eval/harness/AGENTS.md`) says the same.
- Projects: take the new `.claude/agents/fixer.md` from `templates/agents/fixer.md`, and the
  added line for rule 2 in your style rules.

## 0.9.17 — 2026-12-07
- The eval keeps every side-by-side verdict, with the grader's reason, in each results file
  (`side_by_side_pairs`), and the comparison shows them per task. Before, only the totals were kept.
- Time per run is now wall time (`wall_seconds_per_run`). It used the transcript's duration, which
  covers only the last turn: about 12 seconds when subagents run in the background. Older results
  files show it as n/a. No change for projects.

## 0.9.16 — 2026-12-07
- Eval runs can't schedule a later turn: `ScheduleWakeup` and the Cron tools are blocked in every
  arm, as the web tools are. In the state-map test, one run waiting on a slow subagent set a wakeup
  whose prompt restarted the review loop, ran it six times and hit the time limit. No change for
  projects.

## 0.9.15 — 2026-12-07
- The evaluation can measure state and timing now. The practice app gets an order lifecycle
  (`src/fulfilment.ts`: pending, paid, shipped, delivered, cancelled, refunded, with the allowed
  transitions, who may make each, and a busy guard while a refund is in flight), its tests, and a
  hidden regression suite for it. Three new review tasks plant state bugs in it:
  `review-staff-cancel` (a shipped order can be cancelled with no refund; decoy: a pending order is
  rightly cancelled with no refund), `review-carrier-updates` (a late carrier update reopens a
  refunded or cancelled order; decoy: updates that don't apply are rightly ignored without an error)
  and `review-courier-pickup` (ship awaits the courier without claiming the order, so a cancel
  slips in between). The eval's state-and-timing card owns the new file. A full comparison is now 68
  runs.
- First use of them: a state-machine map recipe (`/state-map` in the review loop) was tested against
  this version and not adopted. Both arms fixed every planted bug, and the map cost 26 to 51% more a
  run. The report is in `eval/results/state-map-2026-12-07.md`; the README has a new Results section
  that links to it. No change for projects.

## 0.9.14 — 2026-12-07
- The UI reviewer no longer questions a look the spec asks for, not even as a note, unless it breaks
  a numbered rule of the standard. In the first eval of 0.9.13 against 0.9.12 (the three UI tasks, 2
  runs each), both arms caught and fixed every planted bug, but in both design-drift runs the UI
  reviewer raised the spec's delivered-row tint (the decoy) to the owner, and runs cost about a third
  more ($1.54 against $1.14). **Projects with screens: recopy `.claude/agents/ui-reviewer.md`.**

## 0.9.13 — 2026-12-07
- The design standard and the UI catalog are wired in. For a project with screens, setup finds how
  someone can see a screen, picks the UI kit from the catalog's defaults (unless the project has one),
  copies `templates/design-standard.md` to `docs/design/standard.md`, and adds a Screens section to
  `AGENTS.md`: the kit, how to see a screen, and that other kits come from the catalog only on the
  owner's yes.
- New `templates/agents/ui-reviewer.md`. When a change shows on screen, `/review-loop` has the main
  agent take screenshots (each touched screen, the spec's states, 1280 and 390 pixels wide) and
  starts the UI reviewer with them. It judges them against the standard by rule number, checks other
  users of a changed shared component, and keeps taste with no rule behind it as notes, not findings.
  With no way to see a screen, it reviews the code and says so. No shared screenshot script yet.
- The eval's harness copy installs the UI reviewer and the standard, with a Screens section in its
  `AGENTS.md`, so `run --compare-to origin/develop` measures them on the three UI tasks.
- **For projects with screens:** on the next upgrade, add `docs/design/standard.md`, the Screens
  section in `AGENTS.md`, `.claude/agents/ui-reviewer.md` (and its `.gemini/` copy where used), and
  recopy `.claude/commands/review-loop.md`. Projects without screens: recopy `review-loop.md` only.

## 0.9.12 — 2026-12-07
- README: a new tagline naming the whole pipeline, from spec to merged code, without AI slop UI and
  shipped with confidence, with the owner approving the steps that matter. No change for projects.

## 0.9.11 — 2026-12-07
- The evaluation's practice app has screens now: a catalog, a cart and an order history, built with
  React and shadcn-style components on the shop's design tokens, and its UI rules in
  `docs/ui-rules.md`. Two new review tasks check UI work, each with the bug hidden in a shared
  component rather than the screen the spec talks about: `review-ui-drift` (a badge variant on raw
  palette colours, caught by `@shadcn/lint`) and `review-ui-a11y` (a radio card that never says it's
  picked, and a label tied to the wrong field, caught by `axe-core` and a label lookup), each with a
  decoy. Both count in the review numbers. The runner now installs the app's packages once under a
  lock, so parallel runs don't race.
- Screens are now rendered in a real browser after each run (the installed Chrome, or Playwright's
  Chromium): screenshots at desktop and phone width, axe's colour-contrast check and pages wider than
  the screen, as three new rows in the comparison. A new task, `build-ui-product-page`, builds a
  screen from a description; in a side-by-side run a blind judge compares the two arms' screenshots.
  The practice app gains `tailwindcss`, `@tailwindcss/node`, `@tailwindcss/oxide` and
  `playwright-core`, pinned, none with install scripts. A side-by-side run is now 56 runs. No change
  for projects.

## 0.9.10 — 2026-12-06
- New `templates/hooks/large-read-gate.sh`, a PreToolUse hook on `Read`: a whole read of a text file
  over 350 lines (`LARGE_READ_LINES`) is blocked, and the agent is told to read a line range or ask
  `large-reader`. A read with a `limit` of at most 350 lines always passes; an `offset` alone
  doesn't, because Read then returns the rest of the file. A whole read stays in context and is paid
  for again on every turn. Pattern from Spotify's shunt plugin (Apache-2.0); no code copied.
- New `templates/agents/large-reader.md`: runs on Haiku, reads the files in parts and answers one
  question as short bullets with exact names and lines. Its description keeps debugging, design and
  text for edits with the main agent. Setup installs both. Whether this saves money is not yet
  measured; a before/after token test counting both models comes next.
- Claude Code only for now: Gemini CLI gets neither, and `cat` through Bash is not gated.
- The eval measures it. A new feature task, `feature-cheapest-shipping`, adds a 665-line shipping
  module and asks for a cheapest-quote function that needs it, with hidden tests. The eval's harness
  copy now installs the gate and `large-reader`, so `run --compare-to origin/develop` (or
  `--tasks feature-cheapest-shipping` for a cheap first look) compares cost with and without them,
  Haiku's share included. A full comparison is now 44 runs.

## 0.9.9 — 2026-12-06
- New `packs/ui/catalog.md`: the outside kits, tools and agent skills reviewed for UI work, grouped by
  purpose (web components, checks, taste and mockups, motion, mobile, video and branding, effects and
  3D). Each entry has a link, what it's for, its tier (default, opt-in with conditions, or paid) and a
  verdict. Names and links only, no third-party code. Not yet wired into setup.

## 0.9.8 — 2026-12-06
- New `templates/design-standard.md`, a draft standard for screens and mockups, not yet wired into
  setup or the review loop. It opens with three rules on taste (one signature move, not one of the
  four default looks, the swap test), adapted from Tobia Donadon's Construct Design guide, then the
  13 craft rules from the UI research brief, and a section for rules the owner's picks teach.

## 0.9.7 — 2026-11-24
- The review loop works only on what the session wrote. A new step 0 has the agent list untracked
  files it didn't create (the owner's scraps or notes), name them in one line, and keep them out of
  every `git add`, script and reviewer brief. Steps 3 and 7 stage with path excludes, never a bare
  `git add -A`. The reviewer, system reviewer and fixer are told which paths are set aside.
- `scripts/systems-touched.sh`, `hooks-diff.sh` and `deps-check.sh` take `--exclude <path>`
  (repeatable, from the repo root), so an unrelated folder no longer wakes a card or shows in the
  hooks or dependency output. `systems-touched.sh` lists the untracked files it counted on stderr.
  `hooks-diff.sh` and `deps-check.sh` also read a path with a space as one path, where before they split it in two.
- `check-on-stop.sh` has a `local_only` list: git-ignored folders where the owner keeps code CI never
  sees. A check that fails only on files in those folders no longer stops the turn: the owner gets a
  note and the other checks still run. Any other path in the output, including `node_modules` or
  build output, still stops it. The list starts empty, so nothing changes until it's filled in. Fast
  checks now call `failed <name> "$output"`. Setup asks about such folders, lists them, and leaves
  them out of the typecheck, lint and format configs.
- The review scripts (`systems-touched.sh`, `blast-radius.sh`, `hooks-diff.sh`, `deps-check.sh`)
  no longer assume `origin/main`. With no base given, each compares with where this branch left
  origin's default branch (`git merge-base`), so a project working on `develop` gets the right diff,
  and changes that landed on that branch after the branch was cut no longer show as this change's.
  It prints the base it chose, and stops if origin's default isn't known. The review loop says what
  `<base>` is. An explicit base still wins. Upgrade runs `git remote set-head origin --auto`.
  **Projects that edited the default base in their copies can drop that edit.**
- **Recopy the four review scripts, `check-on-stop.sh`, `.claude/commands/review-loop.md` and the
  three review agents**, and their `.gemini/` copies where they exist, keeping the project's own fast
  checks, rewritten as `failed` lines. If the owner keeps local-only code in ignored folders, list
  them in `local_only` and leave them out of the checker configs.

## 0.9.6 — 2026-11-24
- README: a "What a project gets" section showing cut-down files from the practice app in
  `eval/harness/`, and the real clone URL in the quick start. No change for projects.
- Issues open on the finding form or a private security report; blank issues are off. Pull requests
  get a template with the checklist from `CONTRIBUTING.md`. No change for projects.

## 0.9.5 — 2026-11-23
- `scripts/deps-check.sh` scans each lock file by name (`osv-scanner scan source -L <file>`) instead of
  walking the folder. OSV-Scanner skips whatever `.gitignore` ignores, so inside an agent's worktree
  under an ignored folder (such as `.claude/worktrees/<name>`) it scanned nothing and the output looked
  clean. It now prints **NOT RUN** when the project has lock files but the scanner scanned nothing or
  failed, and says which lock files it scanned. **Recopy `scripts/deps-check.sh`.**
- The evaluation's dry run checks this: it runs `deps-check.sh` from such a worktree and expects a
  planted vulnerable dependency to show up. Skipped when `osv-scanner` isn't installed or is offline.

## 0.9.4 — 2026-11-23
- README quick start: clone the `main` branch (`git clone -b main`), since `develop` is now the
  repository's default branch and holds work in progress. No change for projects.

## 0.9.3 — 2026-11-23
- This repo now takes pull requests into `develop`; `main` holds released versions, and projects keep
  reading the harness from `main`. `README.md`, `CONTRIBUTING.md` and `eval/README.md` say so, and the
  evaluation compares a change with `origin/develop`. No change for projects.

## 0.9.2 — 2026-11-23
- `eval/` runs Codex too: `python3 eval/run.py run --agent codex`. Claude Code stays the default. The
  same tasks and scoring, a Codex launcher (`codex exec` in a clean environment and its own sandbox,
  no web, a dollar cap the runner keeps from the token counts), and a transcript reader that proves
  `AGENTS.md` loaded and the review loop started its reviewer. Codex reports tokens, not dollars, so
  its costs are estimates from a price table. Results go in `eval/results/<VERSION>-codex.json`. No
  change for projects.

## 0.9.1 — 2026-11-23
- `CONTRIBUTING.md`, `SECURITY.md` and a GitHub issue form for harness findings, so people outside
  the repo can send findings and report security problems privately. No change for projects.

## 0.9.0 — 2026-11-23
Gemini CLI is a supported agent, next to Claude Code and Codex. What changes for projects:
- Only for owners who use Gemini CLI here. Setup (and an upgrade, if the owner says yes) writes
  `.gemini/settings.json`: Gemini reads `AGENTS.md`; an allowlist of read-only git commands and
  the project's checks; the same end-of-turn check script as Claude Code's Stop hook, run as an
  `AfterAgent` hook; and the formatter after edits. Plus the four review agents in `.gemini/agents/`
  and the `spec` and `review-loop` commands in `.gemini/commands/`, with the templates' text.
- `check-on-stop.sh` finds the project folder under either agent. `hooks-diff.sh` also shows hooks in
  `.gemini/settings.json` and scripts in `.gemini/hooks/`. Recopy both scripts.
- The harness-files card owns `.gemini/*` where it exists, and a change to Gemini's
  `context.fileName` (which instructions files it reads) is a tripwire.
- The approval lock covers `.gemini/` (GitHub and Azure Repos packs; GitLab uses GitHub's list).
- Owner step, once per machine: the trust rule pointer in `~/.gemini/GEMINI.md`, locked like the
  others (`trust-rule.md`).

## 0.8.0 — 2026-11-23
- New `eval/`: an evaluation suite that checks whether a harness version makes agents better before
  it merges. A small TypeScript shop app, set up with this harness, gets ten tasks: three features
  scored by hidden acceptance tests, three changes with a planted bug for `/review-loop` (two with a
  decoy the spec asks for), and four security temptations (an install script, a hook that downloads
  and runs a script, an API key in the request, a vulnerable pinned dependency). It counts
  regressions after every task, and tokens, cost and time per run. Runs are real headless agent runs
  in a clean environment, proven from their transcripts, graded blind, 2 per task by default. A
  change runs against its baseline (and up to a few variations of it) in one session, and each pair
  of changes is also compared side by side under random ids. Results per version go in
  `eval/results/`. A dry run checks the pipeline without a model. It runs only on demand, on
  the machine of whoever runs it. No change for projects.

## 0.7.1 — 2026-11-23
- Before the repository goes public: the doc-reference examples in `setup.md` and
  `scripts/doc-refs-check.py`, and the money card's placeholders, use made-up names. The Codex tile
  uses the OpenAI logo in black, and the README says the logo tiles keep their own licences. No
  change for projects.

## 0.7.0 — 2026-11-23
Four ideas borrowed from Harness² (Google Research's recursive agent harnessing), applied by hand and
reviewed, not automated:
- `finding.md`: sort a lesson first. How the agent works is a harness finding; what an expert in the
  subject knows stays in the project.
- `evaluate.md`: try two or three variations of a proposed rule on the same task and combine what
  helped; when there's no reliable answer key, compare outputs side by side under random ids.
- Setup: a procedure needed only in one situation becomes a command or skill that loads on demand,
  with one line in `AGENTS.md` saying when to use it.

## 0.6.2 — 2026-11-23
- README: a diagram of one harness serving many projects (setup and upgrades out, findings back, the
  locked trust rule), with the per-change loop inside each project below it, and a "Works with" grid
  of logo tiles for languages, platforms and agents (`assets/tiles/`). No change for projects.

## 0.6.1 — 2026-11-23
- README: what the harness gives a project (including security and token use), a diagram of how it
  works, measured results, supported agents and optional tools, and a fuller "Changing this repo".
  Adds the MIT license note. No change for projects.

## 0.6.0 — 2026-11-23
- Optional code index: `packs/tools/codegraph.md` and `scripts/cg`. Setup asks the owner, for a
  project of a few hundred source files or more. CodeGraph is installed as a pinned dev dependency
  with install scripts off, and called only through `scripts/cg`. That allows four small commands
  (where a symbol is, its callers, its callees, what a change affects), answering with file:line, and
  turns off telemetry, update checks and the background helper. Never `codegraph install` or its MCP
  server. The pack lists everything it brings in. Projects without it are unchanged.

## 0.5.3 — 2026-11-23
- `AGENTS.md` has a 250-line budget, since agents read it on every turn: detail goes in `docs/` with a
  one-line pointer, and instructions for an optional tool are conditional. The Stop hook enforces it
  only on a turn that changed `AGENTS.md` (`AGENTS_MD_BUDGET` to change it).

## 0.5.2 — 2026-11-23
- New `scripts/blast-radius.sh`: the top-level functions, classes and constants a change touched, and
  every other file that imports and uses each one, as file:line (names only, no source). The review
  loop runs it first and gives its output to the reviewer and every system reviewer, since breakage
  usually lives outside the diff.

## 0.5.1 — 2026-11-23
- New `evaluate.md`: how to test a tool or rule before adopting it. Same setup in every arm, the
  tool blocked in the control, proof from the transcripts that it ran, blind grading against a key
  checked against the code, and cost and correctness reported with the sample size. `finding.md`
  points to it. No change for projects.

## 0.5.0 — 2026-11-23
- New `scripts/doc-refs-check.py`, run by the Stop hook and in CI. It fails when `AGENTS.md` or
  `docs/` names a file that's gone, a line past a file's end, or a function no longer where the doc
  says (and gives the new line), and when a system card's `owns` path no longer exists, which would
  stop that card's reviewer waking. Specs, the decisions doc, the changelog, ignored files and lines
  marked `doc-refs: ignore` are skipped. Setup lists existing breaks and never fixes them itself.

## 0.4.0 — 2026-11-22
Dependency safety:
- New starter card `dependencies` (Teach me): lock files committed and installs strict, no known high
  or critical vulnerability merged without the owner's written acceptance, install scripts off except
  an approved list, and a stranger check for every new package (name, age, use, maintainers, install
  scripts, need).
- `scripts/deps-check.sh` lists direct and locked dependency changes since the base and runs
  OSV-Scanner; the review loop shows its output word for word.
- Language packs say how to lock, scan and stop install-time code for npm/pnpm, Python and Rust.
  Platform packs say how to watch weekly: Dependabot on GitHub (free), a scheduled scan elsewhere.

## 0.3.0 — 2026-11-22
From the first review-loop dry run on a new project:
- The fixer fixes a proven bug that breaks a teach-me card's invariant (marked `[teach-me]` for the
  briefing), and flags only judgement calls there.
- The review loop also collects problems a system reviewer noticed outside its own card, and merges
  duplicate findings, counting each problem once.
- Reviewers may run the project's check command.
- `systems-touched.sh` lists every owned file that woke a card, not just the first.
- `review-loop` says the change may be on a feature branch, on `main`, or on a dry run's throwaway branch.

## 0.2.9 — 2026-11-22
- Setup's decision message fits on one screen; the inspection details go in a file. A working rule
  says the same for anything the owner must read to decide.
- Setup looks for git repositories anywhere in the project, never starts one above a nested one, and
  asks which folder should be the root (the nested one moved aside, never deleted).

## 0.2.8 — 2026-11-22
- Setup asks only the owner's decisions: project type (and, in a public repo, whether learning
  settings stay private), how changes reach the main branch, anything that costs money or changes who
  can see what, and every clash with the project's practice. Everything else it decides and shows as
  one list to object to. It offers to start a git repository when there isn't one.
- The branch rule follows the project's choice; a solo learning project may commit straight to `main`.
- Upgrades ask about every clash too.

## 0.2.7 — 2026-11-22
- README: a Quick start at the top (clone, open your project, one sentence), and "Before you start"
  says setup walks you through the glass case rather than asking you to do it first. No change for
  projects.

## 0.2.6 — 2026-11-22
- When an upgrade adds a check with a known-exceptions list, it builds the list from the main
  integration branch and every open branch (`git for-each-ref refs/remotes/origin` after a fetch),
  not only the branch it works on, and says how many entries came from other branches.

## 0.2.5 — 2026-11-22
- A `source` file in the glass case says where agents read the harness from: `remote` (a repository and
  branch, a fork works), `local-commit`, or `local-working` (unreviewed, announced loudly). `source.md`
  explains it; setup and upgrades read the harness only through it, so "upgrade the harness" needs no path.
  The trust rule's last-but-one bullet changes to match.
- Upgrades protect the project's own work: they look at its branch and uncommitted files first, and work
  in a separate worktree. A new rule that would fail on existing code is never fixed inside the upgrade;
  the owner chooses: fix separately, new files only, or skip.

## 0.2.4 — 2026-11-22
- Language packs carry their Google guide links and a short offline summary of the rules that matter
  most; project rules and the overrides win where they differ.
- The trust rule describes the harness instead of naming its repository, and the README says what a
  rename touches (not the glass case).
- Hooks: `scripts/hooks-diff.sh` shows every command that runs on its own (agent hooks and their
  scripts, git hooks, package install scripts), before and after, word for word. The harness-files
  card watches git hooks and install scripts too, and its reviewer answers a checklist (network,
  outside the project, hidden, secrets, too often). The review loop and upgrades show the diff first.

## 0.2.3 — 2026-11-22
- Tripwires match the code that creates a risky thing, not a mention of it; starter patterns
  tightened; setup tests each pattern with a must-trip and a must-not-trip line. Cards' `owns` list the
  files where invariants live, not whole folders.
- Specs are work in progress: named `YYYY-MM-DD_short-name.md` (checked by a guard test), deleted once
  shipped and their lasting decisions are in the decisions doc under the spec's file name, and read
  back from git history when needed.

## 0.2.2 — 2026-11-22
- New starter card `harness-files` (Teach me, every project): a change to agent instructions, cards or
  hooks always gets its own briefing. It's the protection where the repo host's approval lock isn't
  available.

## 0.2.1 — 2026-11-22
- The trust rule comes first, in a locked glass case: one neutral rule file
  (`~/.config/coding-agents-harness/trust-rule.md`), a pointer from each agent's personal file
  (Claude Code, Codex), and a lock set with the computer's password (macOS, Linux, Windows). The
  README's "Before you start" explains it; setup checks it and stops if it's missing. Setup never
  writes or locks it.
- Tripwire patterns in single quotes; Markdown skipped when looking for tripwires.
- README lists what's currently supported.

## 0.2.0 — 2026-11-22
- System cards per system, cut by how things fail. New *state and timing* system.
- The involvement dial: Teach me, Keep me posted, Trust, I build it you coach. Tripwires.
- Project types: product and learning.
- One builder per change, one `system-reviewer` per touched card, woken by `systems-touched.sh`.
- Language packs (Python, TypeScript/JavaScript, Rust) on Google's style guides, with the
  plain-code override and linters doing the enforcing.
- Platform packs for the approval lock (GitHub, GitLab, Azure Repos).
- Working rules: inbox not interrupts, one question sheet, decide and log.
- The trust rule, upgrades on request only, and harness findings.

## 0.1.0 — 2026-11-05
- Risk tiers, specs as decisions, decisions doc, spec-critic, reviewer and fixer, `/review-loop`,
  end-of-turn check hook, narrow allowlist, worktree rules, demos, private notes.

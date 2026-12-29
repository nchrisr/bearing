# Design standard

<!-- Becomes the project's docs/design/standard.md. Short on purpose: every rule is something a
reviewer can point to in a screenshot. Setup copies it into projects with screens; the `ui-reviewer`
checks changes against it. Not yet tested by an on/off eval run. Rewrite rules
that the first runs show to be vague, and add rules the owner's picks and rejections teach. -->

The rules the UI reviewer judges screens and mockups against. A rule that doesn't fit this project
is crossed out here with a reason, not silently ignored.

## The idea comes first

Before a mockup is drawn, write three lines at the top of it:

- **The idea:** one sentence on what makes this product's screen different from any other app's.
- **The signature move:** the one interaction someone would describe to a friend.
- **What to avoid:** two or three ways a screen for this kind of product lets its users down (a
  money screen that hides a fee, a health screen that jokes). Written for this product by the owner
  and the agent, not taken from a list.

Then the screens must carry the first two and show none of the third.

1. **One signature move.** Each screen or flow has one interaction specific to this product, named
   before the design starts. Fade-in on scroll, hover lifts and spinners are polish, not a
   signature move.
2. **Not a default look.** Generated designs tend to land in one of four looks. If a screen shares
   three or more features with one of them, go back to the idea:
   - *Paper edition:* serif headline with one italic word in the accent colour, small mono labels
     everywhere, city names in a corner.
   - *Launch page:* black background, purple glow, a tilted product screenshot.
   - *Dashboard:* a row of four stat cards with sparklines above a table.
   - *Dark dev tool:* near-black panels, mono type, thin borders, a command bar.

   The look itself is not banned. A trading screen can be dense and dark. It has to be chosen for
   the idea, and it still needs the signature move.
3. **The swap test.** Imagine a competitor's name and logo on the screen. If nothing feels off, the
   idea never reached the page.

Watch for the overcorrection: told to avoid generic, a model drifts to the studio portfolio look
(off-white, giant headline, numbered mono labels, a clock in the header). Aim for specific, not for
minimal.

## Craft

4. **One primary action per screen.** It is the most prominent control. Everything else is quieter.
5. **Clear hierarchy.** In two seconds a reader can tell what the screen is for, what the main
   content is, and what to do next.
6. **Spacing comes from the scale.** Related things sit close, unrelated things sit apart. No two
   near-identical gaps (12px next to 14px).
7. **Type comes from the scale.** At most three sizes and two weights on one screen. Body text is
   comfortable to read (lines of roughly 45 to 80 characters).
8. **Colour comes from the theme.** One accent, for actions and emphasis only. Each status colour
   means one thing.
9. **Consistent shapes.** One radius family, one border weight, one shadow style. Nested corners
   match their container.
10. **Alignment.** Elements share edges and baselines. Nothing sits a few pixels off a grid line.
11. **Every state is designed.** Empty, loading, error, long content, one item and many. An empty
    state says what to do next.
12. **Density fits the job.** Data-heavy screens are compact and scannable; onboarding breathes.
    Not the same padding everywhere.
13. **Works at phone and desktop widths.** No horizontal scroll, no clipped text, tap targets big
    enough to hit.
14. **Motion has a purpose.** It shows where something came from or confirms an action. Short (about
    150 to 250 ms), from the motion tokens, and off when the user prefers reduced motion.
15. **Copy is plain and specific.** Buttons say what they do. Errors say what happened and how to
    fix it.
16. **No leftover scaffolding.** No placeholder text, default framework styling, or unstyled native
    controls next to styled ones.
17. **Uses a wide screen.** At desktop width and on a large monitor (1920 pixels), the page doesn't
    stop growing and leave large areas empty: a narrow column on one side, wide margins either side
    of the content, a card half empty beside its text. Keep the limit on the length of a line of
    text, and use the room it leaves (a side column, say). Empty space is fine where the approved
    screens have it or the spec asks for it.
18. **Belongs with the approved screens.** A changed screen looks like it comes from the same app
    as the approved screens below: the same style, header, spacing and layout patterns. A redesign
    keeps a screen's layout pattern (a card grid stays a grid) unless the owner asked to change it.

## Leave out

19. **Every element carries information or an action.** Decoration the page would be cleaner
    without comes out. Unless the owner asks for one, don't add:
    - a pill or badge whose text repeats what the page already says (eyebrow labels like
      "Early access", "New", "Beta")
    - glowing or pulsing dots, status dots that track no real status, and other ornamental dots
    - an icon beside a single line of copy, where the words already say it
    - a marketing paragraph longer than two short sentences: use short bullets instead
20. **No decorative separators.** Don't join pieces of text with a middle dot, bullet or pipe
    ("Author · 2m ago"). Give each piece its own place: a title with a smaller line under it, a
    label and its value, or plain words ("by Author", "2 minutes ago"). Before joining two values
    any way, check they can't be equal or empty ("GOOG · GOOG"). A separator stays only where the
    owner's design calls for one.

## Text

21. **Nothing is said twice.** The same words don't appear twice in one view: a heading repeated by
    the line under it, a card title that repeats its section's heading, a label that says the same
    as its value, one sentence in two places. Say it once, in the place a reader looks first. Where
    two neighbours are filled from data (a title and the line under it), check they can't hold the
    same value. A navigation link may match the title of the page it opens, and rows of data may
    share a value.
22. **No text is cut off.** At phone and desktop width, with the longest real content, every piece
    of text shows in full: none clipped by its container, hidden under another element or run off
    the edge of the screen. An ellipsis is only for content that data supplies (a long name, a file
    path), and only where the full text is one step away. Text the app writes itself (headings,
    buttons, labels, errors) and prices and other numbers are never shortened.
23. **Titles stay short on the page.** Text in a title's place (a page or section heading, a card
    title) takes at most two lines at desktop width and three at phone width. A button, a tab and a
    column heading stay on one line. When a title the app writes runs longer, shorten the words or
    move the detail into the line under it; don't shrink the type below the scale. A title that
    data supplies gets a line limit, shortened as rule 22 allows.

## Approved screens

The screens the owner has approved in a demo: the reference a new or changed screen must look like
it belongs with. One line each, added when the owner approves one.

- <screen: how to reach it (URL or steps), state, date approved>

## Learned in this project

Rules added from the owner's picks and rejections, each with the date and the reason.

- <date: rule, and the mockup or screen that taught it>

## Sources

- Rules 1 to 3 and the overcorrection note: adapted from Tobia Donadon's write-up of the Construct
  Design guide (four default looks, signature move, swap test).
- The "What to avoid" line: adapted from the per-product avoid lists in UI UX Pro Max, 2026-12-27.
- Rules 4 to 16: the harness's UI research brief, 2026-12-04.
- Rules 19 and 20: harness findings, 2026-12-24 (decorative filler on a redesigned public page;
  middle dots as a default separator).
- Rules 21 to 23: harness findings, 2026-12-27 (the same text twice on a page; text cut off; titles
  wrapping over many lines).

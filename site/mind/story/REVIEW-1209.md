# Story review, 12/09

Four reviews: my own (written first), plus three subagents with no context. They saw only the screenshots and the HTML, each through one lens: visual design, a first-time reader, and a copy editor.
Screenshots (numbered 01–25): `C:\Users\何宜东\AppData\Local\Temp\claude\s\369184647092\scratchpad\review-shots\`

Length now: about 29 screens of scroll, 25 distinct beats, and about 190 text elements.

## A. Agreed by 3–4 reviewers → cut or merge

| # | Problem | Change |
|---|---|---|
| A1 | 19 "One weight, four responses" and 20 "Try them" are the same four cards (4/4) | One grid: the cards respond to the weight and are also the links. Remove the separate Try section |
| A2 | The four-piece list beside the Evidence chart is a third grid of four (3/4) | Cut it; the chart gets the full width; drop the 01–09 numbers |
| A3 | Principle 01's dot circle says nothing (3/4) | Show it on a real control that moves from the edge to the centre, or merge it into 02 |
| A4 | Decide takes 5 beats; "So the proportion had to be written down" is weak (3/4) | Make it one screen: the question plus one quote. The answer moves to the ending: *you* decide what matters |
| A5 | Too many rulers, bars and tracks: 17, 18, 19, 21 (3/4) | Merge 17 and 18 into one set of bars. Keep the Light/Careful/Heavy track only once |
| A6 | Small mono labels everywhere: "in Repost and Reading line", "open →", card tags, "London Underground" twice (3/4) | Keep them only on data screens (the chart and Name). Cut the rest |
| A7 | The dot field appears on about 9 screens, so it reads as texture, not as a pointer (2/4, and it's your own rule) | Keep it on: 04, 08 (the word), 09 (the flood), 21. Remove the glows on 10, 12, 13 and 18 |

## B. Concept problems → you decide

- **B1 "weight" runs in two directions.** The claim says weight rises with stake, but in How, "The more you *mind*, the lighter it gets" means weight falls. Both reviewers who checked the logic flagged it, and "minded" was never defined.
  - Suggestion: keep the claim and the formula, and only fix the wording. *minded = attention you have already given (reading, holding).* Change the lead line to "The more you've already *minded*, the less it needs to add."
- **B2 Undoability scores backwards.** 2 means *cannot* be undone. Options: rename it Irreversibility, or keep the question "Can it be taken back?" and leave the name as it is.
- **B3 Name clashes.** "Careful" is both principle 03 and the middle band. "Repost" is both a piece and an action in the How rulers.

## C. Reviewers disagreed → you decide

- **07 "How do we mind… before we [wheel]"**: the designer lists it among the strongest screens; the reader and I think it repeats 01–03.
- **11 the reference photos**: I kept them. The reader says they are inspiration, not evidence, and suggests cutting them or folding one into 08 next to "Mind the Gap".
- **04, the three dimensions**: the designer says it is the busiest screen (6 cards plus 3 glows) and should be simplified. The reader says the dimensions are forgotten by the time they return at 17, so 17 should reuse 04's visual.
- **The ending**: the designer says 21 is the payoff. The reader says it stops on a slider and needs a closing line that calls back to 01, e.g. "Every day, we agree. Now, *mind*."

## D. Smaller

- 05 (balance only) and 06 (headline + captions) can merge into one screen.
- The formula stays pinned through 17–19 and competes with each screen's headline. Show it large once, then let it shrink.
- "Rest on it, or press and hold. It only rises." doesn't work on a scrolling page → cut.
- "worldwide license to everything you post" → "…to your posts" (unless we cite a source).
- In the nav, "Who decides" belongs under How, not Principles.
- The reader understood what the four pieces look like only at about 85% of the way in. Give the four names one line near 09/10, or keep them out until they are shown.

## Done 12/09
- Group A cut (A1–A7). B1 reworded as suggested. The previous page is saved as `versions/v7-full-story-before-cuts.html`.
- Not cut under A6: the small tags in the corners of the Why cards ("terms of service", "live location"…). Without them, some cards don't say what they are.
- "5 of 17 asked a version of it" now sits in the quote's attribution line instead of on its own screen.
- Lag: the halftone photos are now drawn once to a canvas instead of recomputed live in CSS on every frame, the blanket `will-change` is gone, and the dot field stops drawing when no dots are showing.
- `?snap` in the URL makes the page jump with no easing (for checking layouts).
- Groups B2, B3, C and D are still open.

## Kept by everyone
01–03 (the verb stack), 06 (the balance + "weigh the same"), 08 (the dotted *mind* + etymology), 09 (the flood + claim), 13–14 (principles 02 and 03), 21 (Name an action).

## Proposed spine after cuts (~half)
Why: 01–03 → 04 (simplified) → 05+06 → 08 → 09
Evidence: chart only
Principles: (11?) → 02 → 03
How: the question + one quote → stake/minded on one screen → four responses = Try
End: Name an action + closing line

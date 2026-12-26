---
name: unslop
description: Cut AI tells from prose meant to be read as a document. Use when writing or editing documentation, READMEs, design notes, wiki entries, specs, PR descriptions or similar long-form text, and when another skill asks for a writing pass. Do not apply to code, chat replies or short answers.
---

# Unslop

Edit text to remove AI patterns.

## Process

1. Run a first round: one opus agent, every rule below, the documents in the pass.
2. Verify each finding, then rewrite. Preserve meaning, match intended tone.
3. Run a second round: a fresh agent, the rewritten documents, and the first round's applied report. It checks every applied fix is still in place and flags anything that changed back; verify and re-apply what really slipped, and the pass ends.

## How to scan

The pass is two rounds: the first finds, the second guards what the first fixed.

A fresh agent each round is the point. An agent that has seen its own last report defends the report, repeats what you rejected, and stops looking for what it missed. The second round's agent sees the first round's report on purpose. Its job is not to re-litigate the findings but to verify they survived.

The author cannot run this pass alone, whatever the rules say. Whoever wrote a sentence already decided it earns its place, and that is the judgement the rules ask for.

Agents write nothing. When the text is a draft not yet on disk, save it to a temporary file first so it does not travel through the dispatch message. When the pass covers several documents, one agent takes all of them in the same round, since a sentence that repeats what another document already says is only visible with both open.

### Prompts

The first round:

```
You are doing an editing pass. Read <the file or files>. Do not edit anything.
Do not read anything else.

Apply ONLY the rules below. Read every sentence, and at each one ask what the
reader does differently because of it. Flag the sentence when the answer is
nothing, when it is the answer an earlier sentence already gave, or when it
breaks one of the rules. Report only what one of these rules covers.

RULES:
<every rule under Patterns to detect and fix, verbatim, numbers included>

EXCLUSIONS: an adjectival participle ("the bullets that are missing", "before a
change is done") is not a passive under 29, and an adverb that changes
the truth of the sentence ("skip it silently", "usually already") stays.

OUTPUT: one line per finding, in this format:
<file>:<line> | rule <n> | "<exact quoted span>" | <proposed rewrite>
Only sentences with a finding get a line. End with a line TOTAL: <n>.
Nothing else. No preamble, no summary.
```

The second round:

```
You are verifying an editing pass. Read <the file or files> and the report
below. Do not edit anything. Do not read anything else.

For every finding in the report, check the rewritten text still carries its
fix: the pattern the finding cited is gone and the rewrite kept every fact.
Report only findings whose fix is gone or undone, in this format:
<file>:<line> | rule <n> | "<exact quoted span>"
End with a line TOTAL: <n>. Nothing else. No preamble, no summary.

REPORT:
<the applied findings from the first round, verbatim>
```

### Between rounds

Every line is a claim, not an edit. For each one, reread the span and confirm that it is an instance of the rule cited, that the rewrite keeps every fact and the tone, and that the wording it replaces is not the house form the surrounding documents already use. Drop what fails, apply the rest, then run the second round.

The second round's lines are claims too. Reread each and confirm the fix really is gone or undone before re-applying. When the pass ends, report what both rounds found and what the second round caught slipping back.

## Patterns to detect and fix

Rule numbers are stable ids that other skills cite. A removed rule leaves a gap.

3. No trailing "-ing" phrases that add no fact ("highlighting...", "ensuring...").
5. No vague attributions ("experts believe"). Name the source or delete.
7. No AI vocabulary: additionally, crucial, delve, enhance, foster, landscape, pivotal, showcase, testament, underscore, vibrant.
8. Say "is" or "has", not "serves as", "stands as", "boasts", "features".
9. No "not just X, but Y". State the point.
10. Don't force ideas into threes.
11. One name per thing. Repeat it.
12. No "from X to Y" unless X and Y sit on a real scale.
13. No em dashes, en dashes, or hyphens used as dashes, and no parentheses in their place. Use a period or a comma.
14. A colon goes before a list or an example, never mid-sentence as a connector.
15. Don't bold every proper noun or acronym.
16. No bold label and colon that restates its line ("**Performance:** Performance improved..."). A bold lead-in that ends in a period, names the item and adds new detail is fine. A slogan lead-in ("**Shapes say what a thing is.**") names nothing: make it the plain instruction ("**Draw each kind of part with its own shape.**").
17. Sentence case headings.
18. No decorative emojis.
19. Straight quotes.
20. No chatbot phrases ("I hope this helps!", "Let me know if...").
22. No praise or agreement openers. Respond directly.
23. Cut filler. "In order to" becomes "to". Delete "it is important to note that".
24. One hedge at most: "may".
25. No generic conclusions. State specific plans or facts.
26. No abstract metaphor nouns: substrate, wedge, vector, nexus, primitive, harness, surface, scaffolding, paradigm, ratchet, north star, flywheel. Use the concrete word.
27. Say what it does, not how it feels. Name the mechanism or the number. Cut a sentence that could appear unchanged in another project's docs.
28. One point per sentence. Keep cause and effect, condition and result, or premise and consequence together when they read linearly; split or reorder only when a sentence chains unrelated facts, buries the main verb, or forces a reread.
29. Active voice. Name the actor unless it is unknown or doesn't matter.
30. Cut adverbs or use a stronger verb. Give the number.
31. Use the plain word: "use", not "utilize" or "leverage".
32. No metaphor, aphorism, personified code, or figurative verb where a literal phrase exists. No artifact that talks: a shape, label, name or test that "says" or "shows" a rule becomes the rule as an instruction. "The test shows the bug", reporting a real result, stays.
33. Write whole sentences with their articles and verbs. Spell out arrows and abbreviations.
34. Write about the subject, not the text. No spans that announce, count or order what comes next ("Two things to consider:", "I should mention that", "which brings us to the next point"), and no sentence saying what "this section" covers. Headings name their content, never count it.
35. Don't say it twice. Cut a recap or an "in other words" paraphrase unless it adds precision, an example, or a definition. 16 is one case.
36. One referent per pronoun in a sentence. Name the referent or restore a dropped "that". Splitting under 28 does not fix it.
37. State the positive. No double negatives ("not uncommon") or "not about" framing. A single honest negative stays.
38. Write actions as verbs with their actor. "Validation of the input happens in the parser" becomes "The parser validates the input".
39. No "what" clause that points at content without giving it ("label each arrow with what flows"). Write the content or an example.

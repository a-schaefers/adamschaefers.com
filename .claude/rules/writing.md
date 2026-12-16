# Writing rules against slop and AI-isms

These rules bind every sentence written for this project: its docs and READMEs, site and UI copy, CLAUDE.md, commit messages and pull request bodies. The owner adopted them on 2026-12-16 from the house style of the owner's publishing work, where readers who spot one AI-ism stop trusting the rest. They apply to our own sentences only, never to what we quote, to code or to program output.

This file adds to the rules for Adam's writing in CLAUDE.md, and CLAUDE.md wins where they differ: Adam's punctuation (no colon outside a quotation, a title or a citation, straight quotes only), his first person, his humor and his short lines that land a new thought. His own drafts keep his words, as CLAUDE.md says.

## The four tests

- **The deletion test:** Delete the sentence in your head. If every fact, step, command and needed transition survives, the sentence was ceremony. Cut it.
- **The room test:** Read it aloud to the people who use this project. Rewrite any sentence nobody would say to that room.
- **The deep tell:** The writing is smooth and empty. Every sentence is the safest one available, and the reader could have guessed it from the heading. The cure is the particular fact: the file, the flag, the command, the version, the date, the number that does not round off.
- **The absurdity test:** Ask what the opposite claim would be. If no serious project would claim the opposite ("untested", "badly designed", "insecure by design"), the claim is table stakes. Delete it.

## Cut first, never synonym-swap

When a phrase fails these rules, delete the whole sentence or lop off the clause. Nearly every time, that is the fix. Never trade the bad phrase for a thesaurus neighbour ("live and verified" for "fully operational", "seamless" for "frictionless"). That puts a new coat on the same disease. A sentence that adds no concrete fact about the project, its code or its users goes. Shorter beats padded. A reader can scroll to what they want, so do not summarize what sits a screen away. The owner's verdict on padded copy was "too much words", and "be more interesting, shorter and concise".

## Ceremonial AI-speak

The twelve kinds of ceremonial AI-speak, with Adam's own examples, are in CLAUDE.md ("No ceremonial AI-speak, ever"), with "No crouching" beside them. They bind everything here.

## Machine fingerprints

1. **Signature words:** seamless, seamlessly, robust, comprehensive, meticulous, rigorous, pivotal, crucial, vital, indispensable, delve, tapestry, landscape, testament, underscore, showcase, leverage, utilize, facilitate, foster, bolster, paradigm, synergy, holistic, streamline, empower, supercharge, unlock, magic, revolutionize, game-changing, cutting-edge, battle-tested, production-grade, rock-solid, first-class, high-signal, out of the box, clean, modern, sleek, minimal (state the exact line or dependency count instead), premium, intricate, vibrant, multifaceted, nuanced, embark, garner, boasts, interplay, indelible, quietly, load-bearing, deeply rooted, realm of, resonate with, navigate the, valuable insights. One may be the exact word. A cluster is a fingerprint. Use the plain word.
2. **Empty intensifiers:** truly, genuinely, profoundly, remarkably, incredibly, notably, importantly, furthermore, moreover, additionally.
3. **"Serves as" for "is":** "serves as", "stands as", "acts as", "functions as", "marks a shift", "represents a turning point". Write "is", "was", "has" or "uses".
4. **Significance asserted, not shown:** "a key role", "a lasting impact", "sets the stage", "a broader movement", and the trailing clause that adds it (", ensuring...", ", enabling...", ", highlighting...", ", underscoring...", ", reflecting...", ", culminating in...", ", paving the way..."). Give the fact that shows it, or cut.
5. **Vague attribution:** "experts agree", "researchers note", "many users want". Name who, and where, or state the fact.
6. **Hedging disclaimers:** "should be read as ... rather than ...", "does not by itself", "details are limited". Say what is known, or leave it out. A qualification stays if it adds a distinction and goes if it only lowers the claim.
7. **Vague connection:** "associated with", "connected with", "integrates with", "works with", where the plain relation belongs (calls, reads, writes, stores, sends, runs).
8. **Elegant variation:** cycling names for one thing. Name the project the same way every time, never also "the tool", "the platform" and "our solution" in one page. A file, a command or a function is named by its exact name every time.
9. **The reflexive three:** three adjectives or three clauses as a habit of rhythm. Give two when there are two.
10. **"From X to Y" and "whether ... or":** breadth gestured at with nothing named between. Name the things.
11. **Formula openers and closers:** "In today's world", "At its core", "In summary", "In conclusion", "remains relevant", and the closing paragraph that restates and ends on uplift ("Together, these pieces form...").
12. **Stiff synonyms:** utilize, facilitate, commence, prior to, in order to, authored. Write use, help or let, begin, before, to, wrote.
13. **Uniform rhythm and symmetry:** every bullet the same length, every section the same size, every table cell a full sentence. Give the weight where the matter is. Use short lines for verdicts and turns, and longer sentences joined by commas or "and" for walking through an example. A run of short sentences all the way through reads as a drum.
14. **Project slop:**
    - **Feature stacking:** four or more products, flags, versions or figures crammed into one sentence with parenthetical asides. One claim per sentence. Version pins live in the lockfile, not in prose.
    - **Code font as decoration:** backticks mark only what a reader types or finds in code (commands, flags, paths, package names, identifiers, config keys). Never put numbers, ratios, percentages, years, slogans or plain product names in code font.
    - **Link and path stuffing:** a link sits on the words it is about, once per section. Never trail a claim with a parenthesis of links and paths.
    - **Defining the project by absence:** "zero dependencies, zero servers, zero config". Say what it runs on. "Zero" stays only for a measured fact a reader relies on, said once.
    - **Brand words as filler:** the project's slogan words repeated for cadence. A slogan appears once, where it belongs.
    - **Ceremonial headings:** "Founding doctrine", "Abstract (TL;DR)", "Manifesto", "Philosophy". A heading names what its section holds ("How installs work").
    - **Status narration:** "settled and implemented", "live and verified". A status appears once, where status is tracked, with the test or date that shows it.
15. **Boasting of table stakes:** never advertise competence every serious project already has ("fully tested", "carefully designed", "secure by design", "privacy-first", "production-ready", "well-documented", "blazing fast"). Announcing basic competence sounds like an amateur trying to prove legitimacy. Name what only this project has, or say nothing.
16. **Universal claims:** "every", "all", "always", "never" and "any" appear only with a count, a test or the code behind them.
17. **Say it once and stop:** no tail that restates what the sentence said (", so you stay in control", "in a fully automated way"). End the sentence on its fact.
18. **Name the actor:** write the program, the command, the user or the maintainer as the subject. Use "we" only for a decision the maintainers made, and never to praise the project.

**Never flagged:** a contrast that corrects something a real person or document actually claimed, a quotation that supplies the evidence, a short line that delivers a new claim, concrete plain writing with real objects in it, and a word used in its literal technical sense. Never flag anything only because it sounds like AI. Judge what the sentence does.

## Punctuation and sentence shape

- **No semicolon** in our sentences. Split the sentence or join it with a comma and "and".
- **No long dash,** em or en. Write ranges as "60 to 130".
- **Colons** only after a bold lead-in label, before a list, table or code block, and inside code, quotations, titles, times and references. Never mid-sentence to stage a punchline.
- **Straight quotes only,** never curly quotes.
- **Sentence case** in headings, "and" never "&", no trailing period on headings, labels, buttons or table headers.
- **No exclamation marks and no emoji** in prose, headings, badges, tables or UI labels. Use plain words (Yes, Caveat, No).
- **Plain, active sentences:** name the concrete actor and use a direct finite verb. Average 12 to 25 words. Split any sentence past 35 words. Keep paragraphs to 2 to 4 sentences.
- **No double negatives or murky abstractions:** write the plain positive ("runs on one machine"), never "no X is ever indispensable".
- **No ambiguous "it", "this" or "that".** Name the thing.
- **One sense per key term.** Introduce a technical term once, say it plainly, then use it without apology.
- **Quotations** keep their source's words and punctuation exactly, semicolons and dashes included.
- **The template check:** if a heading, summary or claim would still fit after swapping in another project's name, rewrite it with this project's own nouns and measured figures. Never invent a claim or a placeholder number.

## How writing is checked

For a new page or a rewrite, a fresh agent that did not draft the text audits it read-only and fixes nothing. Each finding gives its place, the exact quote, its kind, why it does no work (one line), the fix (cut it, or a rewrite using only facts already there) and a confidence (high, medium or low). The audit reads the first and last sentence of every section for doc-talk and stingers, and ends with the five most overused patterns. A separate pass applies the findings. The writer never grades its own work. When the owner bans a new phrase, add it to this file in the same change.

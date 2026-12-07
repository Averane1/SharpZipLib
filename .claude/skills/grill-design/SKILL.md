---
name: grill-design
description: Interview the developer about a proposed change, one question at a time, until the design is settled, then write an agreed design summary. Use before any non-trivial change to SharpZipLib (new feature, refactor, bug fix that touches more than one method, anything near public API, extraction paths, header parsing or encryption), or when asked to "grill me", "grill this plan" or "settle the design". Do not write or edit code while this skill is active.
---

# Grill the design before writing code

Coding agents make their worst mistakes in design, not syntax. This skill settles the design with the developer first, the way a good reviewer would before a ticket is picked up. The output is a short design summary the developer has agreed to, not code.

## Rules

- **No code changes** while grilling. Reading code, searching and running existing tests are fine.
- **Answer from the code first.** Before asking, check whether the repo already answers it (callers, existing tests, `CLAUDE.md`, git history). Only ask what the code can't tell you, and say what you found.
- **One question at a time.** Each question gets a short context line and your recommended answer with the reason, so the developer can reply "yes" or push back.
- **Don't accept vague answers.** If an answer is "it depends" or "probably", ask the follow-up that pins it down.
- **Keep a running list of decisions** and show it when it changes direction.
- **Stop when the checklist is covered**, or when the developer says to stop. Then write the summary.

## What to cover

Skip what clearly doesn't apply, but say you skipped it.

1. **Problem and scope.** What behaviour changes, for whom, and what's explicitly out of scope? What does "done" look like?
2. **Public API.** Does any `public` or `protected` member get added, renamed, removed, or change signature or behaviour? This library ships on NuGet, so these need explicit approval. Prefer additive changes and overloads over breaking ones.
3. **Compatibility.** Does it compile on `netstandard2.0`? Any newer BCL API needs an `#if` and a fallback. Does it change on-disk format or what other tools can read?
4. **Security.** For anything that reads archives: can an entry name escape the target directory (zip slip)? Are size, count and offset fields from headers trusted? Could input cause unbounded memory or CPU (decompression bomb)? For encryption: are defaults kept, and are keys and passwords kept out of logs and exceptions?
5. **Current behaviour.** Which existing tests cover this area? What characterization tests are needed to pin today's behaviour, including the odd cases, before anything changes?
6. **Design options.** At least two ways to do it, with the trade-off, and which one you recommend.
7. **Tests for the change.** Which NUnit tests, in which `test/` folder and `[Category]`; do any write to disk (`CreatesTempFile`)?
8. **Delivery.** Can it land in PRs under ~400 changed lines? If not, what's the sequence, and does each PR leave `master` green?

## Output

When grilling is done, write the summary in this form and ask the developer to confirm it before any code is written:

```markdown
## Design: <short title>

**Problem:** <one or two sentences>
**Out of scope:** <list>
**Approach:** <chosen option, and why over the alternative>
**Public API impact:** <none | list, each marked approved or pending>
**Files:** <files to change or add>
**Risks and security:** <what could go wrong and how it's handled>
**Tests:** <characterization tests first, then new tests>
**PR plan:** <1..n PRs, each with a one-line scope>
**Open questions:** <anything still undecided>
```

If the developer asks, save it as the description of the first PR or as an issue comment, so the decision is on record next to the code.

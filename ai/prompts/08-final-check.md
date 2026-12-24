# 8. Final check

Guide time: 10 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Act as a strict reviewer. Change nothing yet.

1. Clone the repo into a new folder and run exactly:
   npm ci && npx playwright install && npx playwright test
2. Run the full suite with --workers=4 --repeat-each=3.
3. Search for waitForTimeout, selectors in spec files, hard-coded URLs or credentials, isVisible() in
   conditions, unused code, test.only and skipped tests.
4. Check each requirement below against the code:
   [the author pastes the assignment's tasks, engineering rules and deliverables here]
5. Check that nothing we created is left on the shared site.

Tell me what each check does before you run it. Then give me a list: requirement, met or not, evidence. Then the five places I'm most likely to be asked about.
```

## The author must be able to explain

- Any file in the repo, opened at random
- What was left out, and why

## Hands-on for the author

Open every file and explain it out loud. Anything you can't explain, simplify or remove.

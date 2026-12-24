# 7. CI and README

Guide time: 15 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 7.

- .github/workflows/e2e.yml: Node 20+, npm ci, lint, typecheck, install browsers, 2 shards,
  then merge both shards into one HTML report and upload it, even when tests fail. Limit concurrency,
  because the site is shared.
- README.md: setup; a simple architecture diagram; running one project, tag or test; design decisions
  and trade-offs; known flaky areas; bugs found, linking docs/BUGS.md; next steps; how AI was used;
  actual time spent (leave this for me to fill in).

Every README claim must match the code. Push, watch the workflow, and fix it until it is green.
```

## The author must be able to explain

- Each step of the workflow, in order
- What a shard is, and how two shards become one report
- Why the report is uploaded even when tests fail
- Every design decision and trade-off named in the README

## Hands-on for the author

Read the README line by line and fill in your real time.

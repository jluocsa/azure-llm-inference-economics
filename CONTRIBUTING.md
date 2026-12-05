# Contributing to Frontier LLM Inference Economics on Azure

Contributions that improve technical accuracy against live Microsoft Learn documentation, expand model sizing tables, add test cases to the calculator or `pcr_lint.py`, or refine FinOps KQL queries are welcome.

## Evidence Discipline

Please tag claims consistently across chapters and decision records:

- **`[M]`** — Grounded in published Microsoft Learn or Azure Pricing documentation (include the exact source URL and verification date in `docs/playbooks/prompt-caching/sources.md`).
- **`[Arch]`** — Sanitized architecture pattern or worked capacity model.
- **`[Agree]`** — Target release gate or SLO threshold.
- **`[Validate]`** — Subscription-, region-, or SKU-specific behavior that teams should probe in their own environment.

## Pre-PR Verification

Before opening a pull request, run the full local verification suite:

```bash
npm ci
npm run verify
```

`npm run verify` runs sanitization checks, `pcr_lint.py --self-test` and self-linting, Vue calculator unit tests (`node --test`), the VitePress production build, and the rendered HTML link/anchor integrity gate.

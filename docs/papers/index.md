---
title: White Papers & Copy-Ready Engineering Kits
description: Searchable single-page executive white papers with print-to-PDF support, inline KQL release-gate queries, static CI linters, PR readiness checklists, and pilot ADR templates.
---

<script setup>
import { withBase } from 'vitepress'
</script>

# White Papers & Copy-Ready Engineering Kits

<PageBrief
  stepLabel="DELIVERABLES & MIT KITS"
  readTime="2 min read"
  problem="Production rollouts require a consolidated architecture brief, structured customer-repo decision records, and runnable CI/telemetry checks."
  takeaway="Every live playbook pairs a printable white paper, Python AST linter, KQL gate, and PR checklist with a pilot ADR template + sanitized example for customer repos."
  csaUse="Select the artifact below—Save as PDF for offline sign-off, copy code/KQL straight into CI/CD pipelines, or copy adr-template.md into each customer's repository."
/>

<div class="arch-diagram">
  <svg viewBox="0 0 760 132" role="img" aria-labelledby="kits-map-title kits-map-desc" font-family="Segoe UI, Inter, -apple-system, sans-serif">
    <title id="kits-map-title">Five Turnkey Deliverables Mapped to Workflow Stages</title>
    <desc id="kits-map-desc">Shows 1 Architecture White Paper, 2 Pilot ADR Template &amp; Example (Customer Repo), 3 Repository CI Check (pcr_lint.py), 4 Telemetry Gate (Two-Regime KQL), and 5 Cutover Checklist (C1-C15 PR Template).</desc>
    <rect x="6" y="12" width="142" height="84" rx="6" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.4"/>
    <text x="14" y="31" font-size="8.7" font-weight="700" fill="#183e62">1. Architecture Brief</text>
    <text x="14" y="47" font-size="7.9" fill="#334e68">Single-Page Paper</text>
    <text x="14" y="60" font-size="7.9" fill="#334e68">1-click Print / PDF</text>
    <text x="14" y="80" font-size="7.5" font-weight="700" fill="#1d4ed8">[CC BY 4.0 Handout]</text>
    <rect x="157" y="12" width="143" height="84" rx="6" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.4"/>
    <text x="165" y="31" font-size="8.7" font-weight="700" fill="#183e62">2. ADR Pilot Kit</text>
    <text x="165" y="47" font-size="7.9" fill="#334e68">Template + ADR-001</text>
    <text x="165" y="60" font-size="7.9" fill="#334e68">Customer-repo log</text>
    <text x="165" y="80" font-size="7.5" font-weight="700" fill="#1d4ed8">[MIT Pilot Template]</text>
    <rect x="309" y="12" width="142" height="84" rx="6" fill="#eaf4f5" stroke="#0f766e" stroke-width="1.4"/>
    <text x="317" y="31" font-size="8.7" font-weight="700" fill="#115e59">3. Repo CI Lint</text>
    <text x="317" y="47" font-size="7.9" fill="#334e68">pcr_lint.py AST CLI</text>
    <text x="317" y="60" font-size="7.9" fill="#334e68">Zero 3rd-party deps</text>
    <text x="317" y="80" font-size="7.5" font-weight="700" fill="#0f766e">[MIT Python Kit]</text>
    <rect x="460" y="12" width="143" height="84" rx="6" fill="#eaf4f5" stroke="#0f766e" stroke-width="1.4"/>
    <text x="468" y="31" font-size="8.7" font-weight="700" fill="#115e59">4. Telemetry Gate</text>
    <text x="468" y="47" font-size="7.9" fill="#334e68">Two-Regime KQL</text>
    <text x="468" y="60" font-size="7.9" fill="#334e68">PTU &amp; shard SLOs</text>
    <text x="468" y="80" font-size="7.5" font-weight="700" fill="#0f766e">[MIT KQL Workbook]</text>
    <rect x="612" y="12" width="142" height="84" rx="6" fill="#fff7eb" stroke="#d97706" stroke-width="1.4"/>
    <text x="620" y="31" font-size="8.7" font-weight="700" fill="#92400e">5. Cutover Sign-Off</text>
    <text x="620" y="47" font-size="7.9" fill="#334e68">C1–C15 PR &amp; ADO</text>
    <text x="620" y="60" font-size="7.9" fill="#334e68">Readiness Template</text>
    <text x="620" y="80" font-size="7.5" font-weight="700" fill="#b45309">[Copy-Paste Gate]</text>
    <text x="10" y="118" font-size="8.3" fill="#526c80">All five artifacts stay synchronized in source control, searchable via Ctrl+K / ⌘K, and sanitized automatically on every build.</text>
  </svg>
</div>

Every live playbook in this hub provides **first-class Markdown subpages**—fully searchable via `⌘K` / `Ctrl+K`, deep-linkable by section, 1-click copyable for code/templates, and formatted with `@media print` (**Print / Save as PDF**) when an offline executive handout is needed for Architecture Review Boards or FinOps sign-off.

## 1. Consolidated Architecture White Papers (Single-Page Reader & Print Edition)

| Document | Scope & Highlights | Subpage |
| :--- | :--- | :--- |
| **Model Migration Readiness: Prompt Caching on GPT-5.6 through GPT-6.2 (`v1.0`)** | Consolidated architecture white paper covering Model 2 stateless hydration, GPT-5.6 / GPT-6 / GPT-6.1 / GPT-6.2 caching mechanics, Standard vs. PTU-M breakpoint boundaries, two-regime PTU sizing math + live simulator, `Scope × Volatility` Pos 1–6 prefix taxonomy, `PCR001–006` CI lint rules, two-regime App Insights KQL, and the `C1–C15` readiness standard. Includes built-in **Print / Save as PDF** layout. | **[Read Single-Page White Paper →](/papers/foundry-prompt-caching-gpt56-whitepaper)** |

## 2. Copy-Ready Engineering Kits (Preview, Copy & Raw CLI Downloads)

| Kit Artifact | Purpose | Subpage Preview & Copy | Raw CLI / Query File |
| :--- | :--- | :--- | :--- |
| **`PCR001–PCR006` Static CI Linter (Python CLI)** | Zero-dependency Python AST/regex scanner flagging missing/per-user `prompt_cache_key`, Pos-1 timestamps/`req_ctx`, unsorted `json.dumps` schemas, early RAG chunks, invalid `5.6` PTU-M breakpoints, and missing `cached_tokens` extraction across Responses & Chat APIs. | **[View & Copy Linter →](/papers/engineering-kits#pcr-linter)** | <a :href="withBase('/kits/pcr_lint.py')" download target="_blank" rel="noopener"><code>pcr_lint.py</code></a> |
| **Two-Regime App Insights KQL Release Gate** | Computes deployment-wide `DeployPeakNormTPM` (across all calls sharing the PTU deployment) alongside per-shard `HitRatePct`, `CachedSharePct`, `ReadWriteRatio`, `TTFT_p95_ms`, and `GateStatus` across pre-GPT-6 (`5.6`/`5.4`) and `gpt-6`/`6.1`/`6.2` normalized weights (`<=272K` & `>272K`, `30m` & `12h` writes). | **[View & Copy KQL →](/papers/engineering-kits#kql-release-gate)** | <a :href="withBase('/kits/ptu-cache-release-gate.kql')" download target="_blank" rel="noopener"><code>ptu-cache-release-gate.kql</code></a> |
| **`C1–C15` Migration Readiness PR / Cutover Checklist** | Rendered release-gate sign-off checklist plus a 1-click copyable Markdown block ready to paste into `.github/pull_request_template.md` or Azure DevOps release work items. | **[Open Checklist & PR Template →](/papers/migration-readiness-checklist)** | Markdown subpage + print view |
| **Pilot · Architecture Decision Record (ADR) Template & `ADR-001` Example** | Hub-native ADR template bound to `[M]`/`[Arch]`/`[Agree]`/`[Validate]` evidence tags, `C1–C15` / `C-WP1–C-WP4` controls, and a 4-state provisional lifecycle—designed to live strictly in each customer's own repository (`docs/decisions/`), paired with one sanitized reference example (`ADR-001`). | **[Open ADR Pilot & Example →](/papers/architecture-decision-records)** | <a :href="withBase('/kits/adr-template.md')" download target="_blank" rel="noopener"><code>adr-template.md</code></a> · <a :href="withBase('/kits/adr-001-ethical-wall-ptu-spillover.example.md')" download target="_blank" rel="noopener"><code>ADR-001 example</code></a> |

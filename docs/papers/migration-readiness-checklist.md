---
title: "Template · C1–C15 Migration Readiness PR & Cutover Checklist"
description: Copy-ready Pull Request and Azure DevOps cutover readiness template enforcing C1–C15 across GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2 migrations.
---

# `C1–C15` Migration Readiness PR & Cutover Checklist

<PlaybookMeta
  track="Release Gate Template · C1–C15 Standard"
  provenance="Sanitized Production Reference (MIT Kit)"
  governance="Sanitized · Ready for GitHub / Azure DevOps"
  owners="Open-Source Contributors · PRs Welcome"
  verified="2026-12-05"
  status="Active v1.0"
  printable
/>

<PageBrief
  stepLabel="CUTOVER SIGN-OFF TEMPLATE"
  readTime="2 min setup"
  problem="Production model cutovers require an objective, auditable release-gate record across architecture, CI linting, load testing, and capacity sizing."
  takeaway="Provides both a printable sign-off checklist and a 1-click copyable Markdown template for GitHub PRs or Azure DevOps work items."
  csaUse="Paste the Markdown block at the bottom into .github/pull_request_template.md or print this page for pre-cutover sign-off."
/>

Use this subpage during Architecture Review Boards (or click **Print / Save as PDF** above for offline sign-off), or **1-click copy** the Markdown block at the bottom into `.github/pull_request_template.md` or an Azure DevOps release gate work item.

---

## Rendered Cutover Sign-Off Checklist

- **Service / Agent Workload:** `<service-name>`
- **Source Model → Target Model & SKU:** `<e.g., gpt-5.4-mini → gpt-6.2-sol (PTU-M + Standard spillover)>`
- **Target Cutover Window:** `<YYYY-MM-DD>`

### Layer 1 — Architecture & Static CI Lint (`PCR001–PCR006`)

- [ ] **C1:** Stable prefix boundary (`>=1,024` tokens) documented and mapped to Positions 1–6 (`T0 → L2 → L1 → Volatile Tail`).
- [ ] **C2 (`PCR002`):** Positions 1–3 developer/system instructions and `response_format` schemas contain zero timestamps, user IDs, or request GUIDs (and never mix `system` + `developer` roles in the same request).
- [ ] **C3 (`PCR003`):** `tools[]` definitions sorted deterministically by name and serialized with canonical JSON key order (`sort_keys=True`); Responses API used for function tools on `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.2-sol`, and `gpt-6.2-astra`.
- [ ] **C4 (`PCR004`):** Retrieved RAG chunks, live MCP outputs, and current user query placed at Position 6 (tail).
- [ ] **C6 (`PCR001`):** `prompt_cache_key` set on every GPT-5.6+ call (`{app}:{node}:{ver}:shard-{i}`) with zero per-user/request GUIDs.
- [ ] **C8 (`PCR005` — Standard 5.6+ & PTU-M GPT-6+):** Explicit `prompt_cache_breakpoint` set after Pos 3 (`>=1,024t`) and optionally Pos 4 (`<=4` writes); `L2`/`L1` context placed after `T0` instructions + `tools[]`.
- [ ] **C9 (`PCR005` — GPT-5.6 PTU-M):** Unsupported breakpoint/options fields stripped on the GPT-5.6 PTU-M leg; `prompt_cache_key` preserved across PTU and Standard spillover legs.

### Layer 2 & 3 — Evaluation & Multi-Turn Session Parity

- [ ] **C5:** Multi-turn checkpointed conversation history verified strictly append-only within a session window.
- [ ] **C10:** `prompt_cache_options.ttl` (`30m` vs `12h`), `reasoning.context` (`current_turn` vs `all_turns`), and removal of `prompt_cache_retention` verified.
- [ ] **C12:** 2-pass golden evaluation suite (50–200 cases) passed: repeat hit rate `>=80%`, cached input share `>=60%`, `R/W >=10:1`, and output quality `>=` baseline.

### Layer 5 & 7 — Concurrency Load Test, OTel & PTU Right-Sizing

- [ ] **C7:** Deterministic `prompt_cache_key` sharding (`N = ceil(RPM / 12)`) validated above `~15 RPM` per prefix.
- [ ] **C11 (`PCR006`):** `cached_tokens`, `cache_write_tokens`, `prompt_cache_key`, `gen_ai.prompt_cache.ttl`, and TTFT emitted via metadata-only OpenTelemetry spans (`input_tokens_details` / `prompt_tokens_details`) to Application Insights.
- [ ] **C13:** Peak load test completed below `60–70%` PTU queuing saturation with zero caller-visible HTTP `429`s (and verified APIM spillover where configured).
- [ ] **C14:** PTU capacity model updated from measured deployment-wide `DeployPeakNormTPM` (pre-GPT-6 vs. GPT-6 / 6.1 / 6.2 normalized weights) and rounded up to the deployment scope's minimum &amp; scale increment (`5-PTU` Global/Data Zone; `5-PTU` or `25-PTU` Regional depending on model).
- [ ] **C15:** Readiness artifacts—including accepted target-repo Architecture Decision Records (`docs/decisions/ADR-*.md` via the [ADR Kit](/papers/architecture-decision-records)) with zero unresolved blocking `[Validate]` items—verified and signed off across architecture, platform, and capacity workstreams.

---

## Copy-Ready Markdown (`.github/pull_request_template.md`)

<div class="no-print">

Hover the top-right corner of the block below to copy directly into your repository's PR template:

```markdown
## GPT-5.6 / GPT-6 / GPT-6.1 / GPT-6.2 Model Migration & Prompt Caching Readiness Gate (`C1–C15`)

- **Service / Agent Workload:** `<service-name>`
- **Source Model -> Target Model & SKU:** `<e.g., gpt-5.4-mini -> gpt-6.2-sol (PTU-M + Standard spillover)>`
- **Target Cutover Window:** `<YYYY-MM-DD>`

### Layer 1 — Architecture & Static CI Lint (`PCR001–PCR006`)
- [ ] **C1:** Stable prefix boundary (`>=1,024` tokens) documented and mapped to Positions 1–6 (`T0 -> L2 -> L1 -> Volatile Tail`).
- [ ] **C2 (`PCR002`):** Positions 1–3 system/developer instructions and `response_format` schemas contain zero timestamps, user IDs, or request GUIDs (and never mix `system` + `developer` roles in the same request).
- [ ] **C3 (`PCR003`):** `tools[]` definitions sorted deterministically by name and serialized with canonical JSON key order (`sort_keys=True`); Responses API used for function tools on `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.2-sol`, and `gpt-6.2-astra`.
- [ ] **C4 (`PCR004`):** Retrieved RAG chunks, live MCP outputs, and current user query placed at Position 6 (tail).
- [ ] **C6 (`PCR001`):** `prompt_cache_key` set on every GPT-5.6+ call (`{app}:{node}:{ver}:shard-{i}`) with zero per-user/request GUIDs.
- [ ] **C8 (`PCR005` — Standard 5.6+ & PTU-M GPT-6+):** Explicit `prompt_cache_breakpoint` set after Pos 3 (`>=1,024t`) and optionally Pos 4 (`<=4` writes); `L2`/`L1` placed after `T0` instructions + `tools[]`.
- [ ] **C9 (`PCR005` — GPT-5.6 PTU-M):** Unsupported breakpoint/options fields stripped on the GPT-5.6 PTU-M leg; `prompt_cache_key` preserved.

### Layer 2 & 3 — Evaluation & Multi-Turn Session Parity
- [ ] **C5:** Multi-turn checkpointed conversation history verified strictly append-only within a session window.
- [ ] **C10:** `prompt_cache_options.ttl` (`30m` vs `12h`), `reasoning.context` (`current_turn` vs `all_turns`), and removal of `prompt_cache_retention` verified.
- [ ] **C12:** 2-pass golden evaluation suite (50–200 cases) passed: repeat hit rate `>=80%`, cached input share `>=60%`, `R/W >=10:1`, and output quality `>=` baseline.

### Layer 5 & 7 — Concurrency Load Test, OTel & PTU Right-Sizing
- [ ] **C7:** Deterministic `prompt_cache_key` sharding (`N = ceil(RPM / 12)`) validated above `~15 RPM` per prefix.
- [ ] **C11 (`PCR006`):** `cached_tokens`, `cache_write_tokens`, `prompt_cache_key`, `gen_ai.prompt_cache.ttl`, and TTFT emitted via metadata-only OpenTelemetry spans to App Insights.
- [ ] **C13:** Peak load test completed below `60–70%` PTU queuing saturation with zero caller-visible HTTP `429`s.
- [ ] **C14:** PTU capacity model updated from measured `DeployPeakNormTPM` (pre-GPT-6 vs. GPT-6/6.1/6.2 normalized weights, `<=272K` & `>272K`) and rounded up to the deployment scope's minimum & scale increment (`5-PTU` Global/DZ; `5-PTU` or `25-PTU` Regional).
- [ ] **C15:** Readiness artifacts (including accepted target-repo ADRs in `docs/decisions/` with all blocking `[Validate]` items closed) verified and signed off across architecture, platform, and capacity workstreams.
```

</div>

---
title: "Architecture Decision Record (ADR) Kit & Sanitized ADR-001 Example"
description: Reusable ADR template and sanitized reference example (ADR-001) helping engineering teams document what was decided, why, and what [Validate] blockers remain open—stored strictly inside each workload's repository.
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Architecture Decision Record (ADR) Kit &amp; Sanitized Example

<PlaybookMeta
  track="Decision Record Kit · Architecture Decision Records (ADR)"
  provenance="Open-Source Reference Kit (MIT Template + Sanitized ADR-001)"
  governance="Sanitized · Target-Repo First · MIT License"
  owners="Open-Source Contributors · PRs Welcome"
  verified="2026-12-05"
  status="Active v1.0"
  printable
/>

<PageBrief
  stepLabel="DECISION RECORDS · ADR KIT"
  readTime="5 min read"
  problem="Architecture reviews settle critical SKU, isolation, and spillover choices, yet decisions drift when rationale and unresolved [Validate] assumptions scatter across decks and chat threads."
  takeaway="Copy adr-template.md into your application repo to capture 3–5 high-impact decisions per rollout using [M]/[Arch]/[Agree]/[Validate] tags and a 4-state provisional lifecycle."
  csaUse="Download the raw Markdown template into your repo's docs/decisions/ folder, reference ADR-001 below as a sanitized exemplar, and link closed ADRs into C15 cutover sign-off."
/>

::: warning Repository Boundary (Mandatory Hygiene)
This repository hosts **only the reusable template and sanitized reference examples**. Every live workload Architecture Decision Record—including traffic inputs, regional quota findings, custom sign-offs, and open blockers—**must live exclusively in that workload's own repository** (for example, `docs/decisions/ADR-NNN-<slug>.md`). Never commit organization-specific ADRs to a public repository.
:::

<div class="arch-diagram">
  <svg viewBox="0 0 760 156" role="img" aria-labelledby="adr-flow-title adr-flow-desc" font-family="Segoe UI, Inter, -apple-system, sans-serif">
    <title id="adr-flow-title">Two-Repository Boundary and Four-State ADR Lifecycle</title>
    <desc id="adr-flow-desc">Shows the public Frontier LLM Inference Economics repository supplying adr-template.md and sanitized examples into a target application repository where ADRs move through Proposed, Accepted (Provisional — Open [Validate]), Accepted, and Superseded, feeding into C15 cutover sign-off.</desc>
    <defs><marker id="adr-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#0f766e"/></marker></defs>
    <rect x="8" y="14" width="156" height="104" rx="6" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.4"/>
    <text x="16" y="33" font-size="9.2" font-weight="700" fill="#183e62">Public Hub (Template)</text>
    <text x="16" y="49" font-size="8.1" fill="#334e68">adr-template.md &amp;</text>
    <text x="16" y="62" font-size="8.1" fill="#334e68">sanitized ADR-001</text>
    <text x="16" y="75" font-size="8.1" fill="#334e68">(zero org data)</text>
    <text x="16" y="102" font-size="7.7" font-weight="700" fill="#1d4ed8">[Copy to Target Repo]</text>
    <path d="M164 66 H188" stroke="#0f766e" stroke-width="1.8" marker-end="url(#adr-arr)"/>
    <rect x="192" y="10" width="560" height="114" rx="7" fill="#f8fafc" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="5,3"/>
    <text x="204" y="27" font-size="8.7" font-weight="700" fill="#115e59">Target Repository — docs/decisions/ADR-NNN-&lt;slug&gt;.md (Private System of Record)</text>
    <rect x="204" y="38" width="114" height="72" rx="5" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.3"/>
    <text x="212" y="56" font-size="8.8" font-weight="700" fill="#183e62">1. Proposed</text>
    <text x="212" y="70" font-size="7.8" fill="#334e68">Drafted in Phase 1</text>
    <text x="212" y="82" font-size="7.8" fill="#334e68">review; options &amp; [M]</text>
    <text x="212" y="94" font-size="7.8" fill="#334e68">bounds captured</text>
    <path d="M318 74 H336" stroke="#0f766e" stroke-width="1.6" marker-end="url(#adr-arr)"/>
    <rect x="340" y="38" width="142" height="72" rx="5" fill="#fff7eb" stroke="#d97706" stroke-width="1.4"/>
    <text x="348" y="56" font-size="8.8" font-weight="700" fill="#92400e">2. Provisional</text>
    <text x="348" y="70" font-size="7.8" fill="#8a4b0f">Accepted w/ Open</text>
    <text x="348" y="82" font-size="7.8" fill="#8a4b0f">[Validate] probes &amp;</text>
    <text x="348" y="94" font-size="7.8" fill="#8a4b0f">sign-off blockers</text>
    <path d="M482 74 H500" stroke="#0f766e" stroke-width="1.6" marker-end="url(#adr-arr)"/>
    <rect x="504" y="38" width="112" height="72" rx="5" fill="#eaf4f5" stroke="#0f766e" stroke-width="1.5"/>
    <text x="512" y="56" font-size="8.8" font-weight="700" fill="#115e59">3. Accepted</text>
    <text x="512" y="70" font-size="7.8" fill="#334e68">All [Validate] items</text>
    <text x="512" y="82" font-size="7.8" fill="#334e68">closed; linked in</text>
    <text x="512" y="94" font-size="7.8" fill="#334e68">Phase 3 C15 gate</text>
    <path d="M616 74 H634" stroke="#0f766e" stroke-width="1.6" marker-end="url(#adr-arr)"/>
    <rect x="638" y="38" width="102" height="72" rx="5" fill="#edf3fb" stroke="#93adc7" stroke-width="1.3"/>
    <text x="646" y="56" font-size="8.8" font-weight="700" fill="#183e62">4. Superseded</text>
    <text x="646" y="70" font-size="7.8" fill="#334e68">Model wave or</text>
    <text x="646" y="82" font-size="7.8" fill="#334e68">revisit trigger</text>
    <text x="646" y="94" font-size="7.8" fill="#334e68">opens ADR-MMM</text>
    <text x="10" y="142" font-size="8.3" fill="#526c80">Workload-specific decisions remain strictly in your private repo; only generalized, sanitized patterns belong in public reference repos.</text>
  </svg>
</div>

---

## 1. Scope, Guardrails &amp; Lifecycle

Standard MADR templates work well for generic application code, but enterprise Azure AI rollouts have platform-specific failure modes: model waves (`gpt-5.6` &rarr; `gpt-6` &rarr; `gpt-6.1` &rarr; `gpt-6.2`), SKU breakpoint differences, regional PTU quota uncertainty, and ethical-wall sign-offs. This kit binds ADRs directly to our four-tier evidence discipline (`[M]`/`[Arch]`/`[Agree]`/`[Validate]` in [Sources](/playbooks/prompt-caching/sources)) and [`C1–C15`](/playbooks/prompt-caching/govern/14-readiness-standard) / [`C-WP1–C-WP4`](/playbooks/prompt-caching/profiles/regulated-multi-engagement#4-workpaper-grade-reproducibility-across-model-retirements) verification kits.

### Practical Usage Guardrails

- **Keep volume surgical (`3–5` ADRs per rollout):** Write ADRs only for high-cost, hard-to-reverse, or cross-workstream decisions—such as SKU/capacity posture, ethical-wall cache isolation, APIM spillover strategy, model-snapshot pinning, or telemetry/PII boundaries. Aim for **1–2 concise pages** per ADR.
- **Fit cleanly into phased cutover execution:**
  - **Phase 1 (Baseline Audit &amp; Design):** Open `Proposed` or `Accepted (Provisional — Open [Validate])` ADRs in your repo's `docs/decisions/` directory.
  - **Phase 2 (Prefix &amp; APIM Implementation):** Execute regional quota checks, `pcr_lint.py` CI wiring, and failover drills to close open `[Validate]` items.
  - **Phase 3 (Cutover Sign-Off):** Promote verified ADRs to `Accepted` and reference them from the signed [`C1–C15` Readiness Record](/papers/migration-readiness-checklist).
- **Keep "What Is Still Open" strictly decision-scoped:** Use Section 6 (*Open `[Validate]` Items & Decision Blockers*) exclusively for unverified assumptions, subscription probes, and risk/FinOps sign-offs that could change or block the architecture. Track day-to-day engineering work in GitHub Issues or Azure Boards—never turn an ADR into a sprint backlog.

### Four-State Status Lifecycle

| Status | Meaning in Customer Repo | Exit Condition |
| :--- | :--- | :--- |
| **`Proposed`** | Drafted during discovery or ADS; options and `[M]` constraints documented for Architecture, Risk, and FinOps review. | Stakeholders align on a direction (`Provisional` or `Accepted`) or reject. |
| **`Accepted (Provisional — Open [Validate])`** | Direction is approved so Phase 2 implementation can proceed, **subject to** closing explicit empirical `[Validate]` probes or sign-offs in Section 6. | Every row in Section 6 reaches `Closed` with linked evidence &rarr; promote to `Accepted`. |
| **`Accepted`** | Decision is live and empirically verified against target subscription quotas, CI checks (`PCR001–006`), evals, and KQL telemetry. | Remains authoritative until a Section 7 revisit trigger fires. |
| **`Superseded by ADR-MMM`** | Replaced due to a model wave, `>272K` context shift, quota change, or compliance update; kept immutable for audit history. | Link forward to the superseding ADR. |

---

## 2. Copy-Ready ADR Template (`adr-template.md`) {#adr-template}

Drop `adr-template.md` straight into the customer repository (for example, `docs/decisions/adr-template.md`), then copy it per decision as `ADR-001-<slug>.md`, `ADR-002-<slug>.md`, etc.

- **Raw template download (MIT):** <a :href="withBase('/kits/adr-template.md')" download target="_blank" rel="noopener"><strong><code>Download adr-template.md</code></strong></a>
- **Raw sanitized example download (MIT):** <a :href="withBase('/kits/adr-001-ethical-wall-ptu-spillover.example.md')" download target="_blank" rel="noopener"><strong><code>Download adr-001-ethical-wall-ptu-spillover.example.md</code></strong></a>

<div class="no-print">

<<< @/public/kits/adr-template.md{markdown}

</div>

---

## 3. Sanitized Reference Example (`ADR-001`) {#adr-001-sanitized-example}

The reference record below illustrates a realistic, high-signal ADR grounded directly in the [Prompt Caching &amp; PTU Readiness Playbook](/playbooks/prompt-caching/start/01-executive-thesis) and the [Regulated Multi-Engagement &amp; Compliance Profile](/playbooks/prompt-caching/profiles/regulated-multi-engagement). Notice how it stays intentionally in **`Accepted (Provisional — Open [Validate])`** until four concrete subscription probes and Risk sign-offs close prior to Phase 3 cutover (`C15`).

### ADR-001: Ethical-Wall Cache Posture & Seasonal PTU-M + APIM PAYG Spillover

| Field | Value |
| :--- | :--- |
| **ADR ID** | `ADR-001` |
| **Status** | **`Accepted (Provisional — Open [Validate])`** |
| **Date** | `2026-12-05` (Last updated: `2026-12-05`) |
| **Workload / Service** | `regulated-advisory-workbench` (Model 2 stateless multi-node control-evaluation platform) |
| **Target Model, SKU & Region** | `gpt-6-sol` (`2026-09-22`), Data Zone `PTU-M` primary (`110 PTUs`) + Data Zone Standard PAYG spillover behind Azure APIM |
| **Decision Owners (Roles)** | Solution Architect Lead, Platform & APIM Lead, Second-Line Risk Reviewer, FinOps Capacity Lead |
| **Playbook & Controls** | [Prompt Caching Playbook (`C1–C15`)](/playbooks/prompt-caching/govern/14-readiness-standard) &amp; [Regulated Profile (`C-WP1–C-WP4`)](/playbooks/prompt-caching/profiles/regulated-multi-engagement#4-workpaper-grade-reproducibility-across-model-retirements) |
| **Learn Constraints Verified** | `2026-12-05` (<span class="ev-badge ev-m">[M]</span> verified against [Sources R1–R6](/playbooks/prompt-caching/sources)) |

#### 1. Context & Decision Trigger

- **Trigger:** Retiring `gpt-4.1` and `gpt-5.4` deployments require cutover to the `GPT-5.6+` / `GPT-6` family ahead of the Q1 statutory filing and fiscal year-end audit-close peak.
- **Workload Shape:** Stateless Model 2 web/container agents invoke the LLM `3–8×` per user turn (`10,000` input + `500` output tokens; `Pos 1–3` firm methodology + sorted `tools[]` `>=1,024` tokens). Concurrency runs at `60 RPM` steady off-peak across 10 months and surges `4×` to `240 RPM` during a 2-month statutory filing cliff (`4.752M` incremental burst calls across `44` business days at `10` peak hrs/day).
- **Non-Negotiable Constraints:** Strict ethical walls across concurrent client matters (clean-room tiers prohibit any temporary client-text KV caching), internal FinOps chargeback across `5,000+` `cost_center` codes without destroying cache hit rates, and workpaper-grade verdict parity across primary and spillover traffic.

#### 2. Verified Platform Constraints <span class="ev-badge ev-m">[M]</span>

- <span class="ev-badge ev-m">[M]</span> **Exact-prefix isolation &amp; output invariance:** Prompt caching reuses precomputed KV attention tensors only when the caller sends the exact character-for-character leading prefix (`>=1,024` tokens), never shares caches across Azure subscriptions, stays within the Data Zone/Regional deployment boundary, and has zero impact on model output content ([R1](/playbooks/prompt-caching/sources), verified `2026-12-05`).
- <span class="ev-badge ev-m">[M]</span> **PTU-M explicit breakpoint boundary:** `GPT-5.6` on `PTU-M` supports automatic prefix caching and `prompt_cache_key`, **not** `prompt_cache_options.mode = "explicit"` or `prompt_cache_breakpoint`. Explicit breakpoints on `PTU-M` are supported on **`GPT-6` and newer** (`gpt-6-*`, `gpt-6.1-*`, `gpt-6.2-*`) ([R1](/playbooks/prompt-caching/sources), verified `2026-12-05`).
- <span class="ev-badge ev-m">[M]</span> **`gpt-6-sol` (`2026-09-22`) PTU-M sizing &amp; short-context weights (`<=272K` input):** `3,000` Normalized TPM/PTU (`15` min PTUs, `5`-PTU increment); normalized weights `1.0x` input, `0.10x` cached read, `1.25x` (`30m`) / `2.50x` (`12h`) write, `5.0x` output; `12h` TTL cache-write billing applies (effective Nov 1, 2026) ([R2, R3](/playbooks/prompt-caching/sources), verified `2026-12-05`).
- <span class="ev-badge ev-m">[M]</span> **Multi-turn reasoning default:** `gpt-5.6` and `gpt-6` models default `reasoning.context` to `"all_turns"` (previously `"current_turn"` on `5.4`/`5.5`), amplifying multi-turn input volume unless explicitly pinned ([R5](/playbooks/prompt-caching/sources), verified `2026-12-05`).

#### 3. Decision <span class="ev-badge ev-arch">[Arch]</span> &amp; <span class="ev-badge ev-agree">[Agree]</span>

Migrate `regulated-advisory-workbench` to **`gpt-6-sol` (`2026-09-22`) Data Zone `PTU-M` (`110 PTUs` baseline) paired with APIM `429 Retry-After` spillover to `gpt-6-sol` (`2026-09-22`) Standard PAYG**:

1. **Tiered Ethical-Wall Cache Postures (`Posture A` &amp; `Posture B`)** <span class="ev-badge ev-arch">[Arch]</span>:
   - *Restricted Clean-Room Matters (`Posture A`):* `prompt_cache_options: {"mode": "explicit", "ttl": "30m"}` with **one** `prompt_cache_breakpoint` after `Pos 3` (`T0` zero-client methodology &amp; sorted `tools[]` only); `Pos 4–6` client tokens never enter KV cache.
   - *Standard Multi-Engagement Matters (`Posture B`):* Breakpoint #1 after `Pos 3` (`T0`) + Breakpoint #2 after `Pos 4` (`L2` Engagement Card), with sampled workpaper evidence and queries strictly at `Pos 6`.
   - Pin `reasoning.context = "current_turn"` on stateless control-evaluator nodes.
2. **Decoupled FinOps Chargeback &amp; Deterministic Sharding** <span class="ev-badge ev-arch">[Arch]</span>:
   - Transmit pseudonymized `x-cost-center` / `x-engagement-hash` strictly in HTTP headers to APIM; strip both before forwarding to Foundry and emit `finops.cost_center` + `finops.practice` on metadata-only OTel spans.
   - Format `prompt_cache_key` as `advisory:<practice_node>:v4:shard-<0..19>` (`N = ceil(240 / 12) = 20` shards via `hmac_sha256(salt, engagement_id) % 20`), zero client/matter IDs in keys (`PCR001`), keeping peak load `<=12 RPM/shard` while maintaining `3 RPM/shard` off-peak warmth within `30m` TTL.
3. **Seasonal Baseline PTU-M + Immutable-Snapshot APIM Spillover** <span class="ev-badge ev-arch">[Arch]</span>:
   - Reserve `110 PTUs` Data Zone `PTU-M` for the 10-month `60 RPM` steady baseline (`330,000` Norm TPM at `5,500` Norm Tokens/call cached) and route the 2-month `240 RPM` filing cliff (`4.752M` burst calls) via APIM `429 Retry-After` circuit breaker to Standard PAYG.
   - Pin both PTU-M and Standard legs to dated snapshot `2026-09-22` with auto-upgrade disabled during active audit/filing cycles (`C-WP1`).
4. **Agreed Release SLOs** <span class="ev-badge ev-agree">[Agree]</span>: Repeat hit rate `>=80%`, cached input share `>=60%`, `R/W >=10:1`, steady-state PTU saturation `<60–70%`, `>=95%` human-adjudicated workpaper verdict concordance, and `100%` verifiable citation anchors (`C-WP3`).

#### 4. Alternatives Considered &amp; Trade-Offs <span class="ev-badge ev-arch">[Arch]</span>

| Option | Pros | Cons / Failure Modes | Illustrative Annual Capacity &amp; TCO | Disposition |
| :--- | :--- | :--- | :--- | :--- |
| **Option 1 (Chosen):** `gpt-6-sol` `110 PTUs` base + APIM Standard PAYG spillover + Posture A/B explicit breakpoints | Enforces Posture A zero-client-cache directly on PTU-M; eliminates 10-month idle PTUs; preserves identical snapshot across legs | Requires APIM `429 Retry-After` circuit breaker, header stripping &amp; Standard burst TPM validation | **`$395,472/yr`** (`$343,200` PTU + `$52,272` burst) — **saves `71%` vs. Option 2 (`87%` vs. Option 3)** | **Chosen** |
| **Option 2:** `gpt-6-sol` cache-tuned Peak PTU (`440 PTUs` year-round) | Zero spillover policy complexity; uniform PTU latency during filing cliff | Leaves `330 PTUs` (`75%`) underutilized for 10 off-peak months | `$1,372,800/yr` (`3.47×` Option 1) | **Rejected** |
| **Option 3:** Un-tuned Peak PTU (`0%` cache hit, `1,000 PTUs` year-round) | No prefix refactoring or sharding needed | `2.27×` higher Normalized Tokens/call (`12,500` vs. `5,500`) plus 10-month idle over-provisioning | `$3,120,000/yr` (`7.89×` Option 1) | **Rejected** |
| **Option 4:** `gpt-5.6-terra` `PTU-M` primary + Standard spillover | `0%` cached PTU draw under pre-GPT-6 weights | `GPT-5.6 PTU-M` does **not** support `mode: "explicit"` breakpoints <span class="ev-badge ev-m">[M]</span>; breaks single-pool Posture A enforcement | Lower cached PTU weight, but forces separate Standard-only or dedicated subscription routing for clean-room tiers | **Rejected** |

#### 5. Consequences, Controls &amp; Verification Mapping

- **Positive:** Saves `71%` annual TCO vs. peak-sized cached PTUs (`87%` vs. un-tuned), satisfies zero-client-cache isolation on clean-room tiers inside one Data Zone pool, and preserves cross-engagement `T0` cache hits alongside granular cost-center chargeback.
- **Negative / Operational Cost:** Requires `Pos 1–6` middleware refactoring with `sort_keys=True` tool serialization, APIM `429 Retry-After` pool + header-stripping policy maintenance, and a metadata-only workpaper lineage store (`C-WP4`).

| Control ID | Verification Mechanism / Kit | Customer Repo Evidence Target |
| :--- | :--- | :--- |
| `C1–C4`, `C6`, `C8`, `C11` | [`pcr_lint.py`](/papers/engineering-kits#pcr-linter) (`PCR001–PCR006`) in PR CI | `.github/workflows/pcr-lint.yml` |
| `C5`, `C10`, `C12`, `C-WP3` | 2-pass DeepEval golden workpaper suite (`50–200` adjudicated cases) | `evals/workpaper_parity_suite.py` |
| `C7`, `C11`, `C13–C14` | [`ptu-cache-release-gate.kql`](/papers/engineering-kits#kql-release-gate) + [FinOps Chargeback KQL](/playbooks/prompt-caching/profiles/regulated-multi-engagement#2-chargeback-vs-cache-key-separation-preventing-cardinality-collapse) + `240 RPM` load test | `observability/kql/ptu-cache-release-gate.kql` |
| `C15`, `C-WP1`, `C-WP2`, `C-WP4` | Immutable snapshot IaC pin (`2026-09-22`), risk attestation &amp; [`C1–C15` Readiness Record](/papers/migration-readiness-checklist) | `docs/releases/c1-c15-readiness-record.md` |

#### 6. Open <span class="ev-badge ev-val">[Validate]</span> Items &amp; Decision Blockers (What Is Still Open)

*Status remains **`Accepted (Provisional — Open [Validate])`** until `VAL-1` through `VAL-4` close ahead of Phase 3 cutover sign-off (`C15`).*

| ID | Open Item / Unverified Assumption | Verification Probe / Kit | Owner Role | Blocking Gate | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`VAL-1`** | Confirm `110 PTUs` Data Zone `gpt-6-sol` (`2026-09-22`) quota AND `>=2.0M` raw TPM Standard PAYG burst headroom (`180 RPM` spillover × `10,500` prompt+output tokens + `max_tokens` rate-limit estimation buffer, vs. `~990K` billed normalized TPM) in the target Azure region. | Foundry Quota Calculator + regional allocation check ([R4](/playbooks/prompt-caching/sources)) | Platform &amp; Capacity Lead | Pre-Phase 2 Provisioning | `Open` |
| **`VAL-2`** | Empirically verify on live `gpt-6-sol` Data Zone `PTU-M` that Posture A (`mode: "explicit"`, BP#1 at Pos 3) writes zero `Pos 4–6` tokens and hits `>=80%` hit rate, `>=60%` share, and `>=10:1` R/W across `20` shards. | 2-pass cache probe + [`ptu-cache-release-gate.kql`](/papers/engineering-kits#kql-release-gate) | App Engineering Lead | Phase 3 `C12` Eval Gate | `Open` |
| **`VAL-3`** | Obtain formal Second-Line Risk &amp; Independence sign-off on `C-WP2` (KV cache output-invariance attestation) and the Posture A vs. Posture B engagement-tier mapping. | Risk review packet citing `[M]` R1 + `C-WP1–C-WP4` | Second-Line Risk Reviewer | Pre-Cutover `C15` | `Open` |
| **`VAL-4`** | Execute APIM `429 Retry-After` circuit-breaker failover drill at `240 RPM` confirming zero mid-stream SSE replay corruption, preserved `prompt_cache_key`, stripped `x-cost-center`, and identical `2026-09-22` snapshot headers. | Layer 5 peak load test + APIM trace check | Platform &amp; APIM Lead | Phase 3 `C13` Load Gate | `Open` |

#### 7. Revisit &amp; Supersede Triggers

1. **Upgrade to `gpt-6.1-sol` or `gpt-6.2-sol` (`2026-11-17`):** Moving from `gpt-6-sol` (`0.10x` cached read) to `gpt-6.1-sol` or `gpt-6.2-sol` (`0.05x` cached read) halves cached-read PTU draw, requires Responses API for function tools <span class="ev-badge ev-m">[M]</span>, and triggers PTU re-sizing (`C14`) plus fresh workpaper concordance checks (`C-WP3`).
2. **Long-Context Tier Crossing (`>272K` input tokens):** Crossing `272K` shifts GPT-6 normalized weights to `2.0x` input / `0.2x` cached read / `2.5x` (`30m`) or `5.0x` (`12h`) write / `7.5x` output <span class="ev-badge ev-m">[M]</span>, invalidating the `110 PTUs` baseline model.
3. **Baseline Demand Shift:** Sustained 30-day off-peak P90 demand exceeding `~42 RPM` (pushing `110 PTUs` past `~70%` sustained queuing saturation, vs. the `60 RPM` / `100%` spillover ceiling) or spillover exceeding `25%` of annual spend triggers a baseline reservation recalculation.
4. **Snapshot Retirement or Regulatory Change:** Retirement notice on `gpt-6-sol` (`2026-09-22`) or a client MSA mandating dedicated single-tenant subscriptions rather than Posture A `explicit` mode.

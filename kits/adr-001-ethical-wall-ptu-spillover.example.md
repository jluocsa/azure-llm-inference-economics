<!--
SANITIZED REFERENCE EXAMPLE (ILLUSTRATIVE ONLY):
- Demonstrates how an architect fills out adr-template.md inside an application repository (e.g., docs/decisions/ADR-001-ethical-wall-ptu-spillover.md).
- All workload names, cost figures, and dates mirror the public sanitized reference math in Frontier LLM Inference Economics on Azure (Playbook & Regulated Multi-Engagement Profile).
- Zero customer identifiers, tenant GUIDs, stakeholder names, or confidential pricing terms appear in this file.
-->

# ADR-001: Ethical-Wall Cache Posture & Seasonal PTU-M + APIM PAYG Spillover

| Field | Value |
| :--- | :--- |
| **ADR ID** | `ADR-001` |
| **Status** | `Accepted (Provisional — Open [Validate])` |
| **Date** | `2026-12-05` (Last updated: `2026-12-05`) |
| **Workload / Service** | `regulated-advisory-workbench` (Model 2 stateless multi-node control-evaluation platform) |
| **Target Model, SKU & Region** | `gpt-6-sol` (`2026-09-22`), Data Zone `PTU-M` primary (`110 PTUs`) + Data Zone Standard PAYG spillover behind Azure APIM |
| **Decision Owners (Roles)** | Solution Architect Lead, Platform & APIM Lead, Second-Line Risk Reviewer, FinOps Capacity Lead |
| **Playbook & Controls** | Prompt Caching & PTU Readiness Playbook (`C1–C15`) & Regulated Multi-Engagement Profile (`C-WP1–C-WP4`) |
| **Learn Constraints Verified** | `2026-12-05` (`[M]` verified against Microsoft Learn R1–R6) |

---

## 1. Context & Decision Trigger

- **Trigger:** Retiring `gpt-4.1` and `gpt-5.4` deployments force a migration to the `GPT-5.6+` / `GPT-6` family ahead of the Q1 statutory filing and fiscal year-end audit-close window.
- **Workload Shape:** Model 2 stateless web/container agents invoke the LLM `3–8x` per user turn with an average `10,000` input tokens + `500` output tokens (`Pos 1–3` firm methodology + sorted `tools[]` >= `1,024` tokens). Concurrency follows a 10-month steady off-peak baseline (`60 RPM`) punctuated by a 2-month statutory filing cliff (`240 RPM` peak, `4x` surge; `4.752M` incremental burst calls across `44` business days at `10` peak hrs/day).
- **Non-Negotiable Constraints:**
  1. Strict ethical walls across concurrent client engagements/matters; restricted M&A clean-room tiers prohibit any temporary client-text KV cache writes.
  2. Internal FinOps chargeback must attribute normalized token consumption across `5,000+` active `cost_center` / engagement codes without collapsing prompt-cache hit rates.
  3. Workpaper verdicts must remain reproducible across primary PTU-M and burst spillover traffic.

---

## 2. Verified Platform Constraints (`[M]`)

- `[M]` **Exact-prefix isolation & output invariance:** Azure OpenAI prompt caching reuses KV attention tensors only when the caller sends the exact character-for-character leading prefix (`>=1,024` tokens), never shares caches across Azure subscriptions, stays within the Data Zone/Regional deployment boundary, and has zero impact on output content — *Source: Microsoft Learn Prompt Caching (`R1`, verified `2026-12-05`)*.
- `[M]` **PTU-M explicit breakpoint boundary:** `GPT-5.6` on `PTU-M` supports automatic prefix caching and `prompt_cache_key`, **not** `prompt_cache_options.mode = "explicit"` or `prompt_cache_breakpoint`. Explicit breakpoints on `PTU-M` are supported on **`GPT-6` and newer** (`gpt-6-*`, `gpt-6.1-*`, `gpt-6.2-*`) — *Source: Microsoft Learn Prompt Caching (`R1`, verified `2026-12-05`)*.
- `[M]` **`gpt-6-sol` (`2026-09-22`) PTU-M sizing & short-context weights (`<=272K` input):** `3,000` Normalized TPM per PTU (`15` min PTUs, `5`-PTU increment), normalized token weights `1.0x` ordinary input, `0.10x` cached read, `1.25x` (`30m`) / `2.50x` (`12h`) cache write, and `5.0x` output; `12h` TTL cache-write billing applies (effective Nov 1, 2026) — *Source: Microsoft Learn PTU Sizing & Pricing (`R2`, `R3`, verified `2026-12-05`)*.
- `[M]` **Multi-turn reasoning default:** `gpt-5.6` and `gpt-6` models default `reasoning.context` to `"all_turns"` (previously `"current_turn"` on `5.4`/`5.5`), amplifying multi-turn token consumption unless pinned explicitly — *Source: Microsoft Learn Reasoning Models (`R5`, verified `2026-12-05`)*.

---

## 3. Decision (`[Arch]` & `[Agree]`)

We will migrate `regulated-advisory-workbench` to **`gpt-6-sol` (`2026-09-22`) Data Zone `PTU-M` (`110 PTUs` baseline) paired with APIM `429 Retry-After` spillover to `gpt-6-sol` (`2026-09-22`) Standard PAYG**, enforcing tiered ethical-wall caching and decoupled FinOps chargeback `[Arch]`:

1. **Tiered Ethical-Wall Cache Postures (`Posture A` & `Posture B`):**
   - **Restricted Clean-Room Matters (`Posture A` — Zero-Client-Cache Mode):** Set `prompt_cache_options: {"mode": "explicit", "ttl": "30m"}` with **one** `prompt_cache_breakpoint` after `Pos 3` (`T0` firm methodology, rubrics, and sorted `tools[]` only). `Pos 4–6` client/matter tokens are never written to KV cache.
   - **Standard Multi-Engagement Matters (`Posture B` — Two-Tier Scoped Mode):** Place Breakpoint #1 after `Pos 3` (`T0`) and Breakpoint #2 after `Pos 4` (`L2` Engagement Scope Card), placing sampled workpaper evidence and user queries strictly at `Pos 6`.
   - Pin `reasoning.context = "current_turn"` on stateless evaluator nodes unless a node explicitly requires multi-turn reasoning carryover.
2. **Decoupled Chargeback & Deterministic Key Sharding:**
   - Carry pseudonymized `x-cost-center` and `x-engagement-hash` strictly in HTTP headers to Azure APIM; strip both headers before forwarding to Foundry and emit `finops.cost_center` + `finops.practice` on metadata-only OpenTelemetry spans.
   - Format `prompt_cache_key` as `advisory:<practice_node>:v4:shard-<0..N-1>` with **zero** client/matter/user IDs. Use `N = 20` deterministic shards (`ceil(240 RPM / 12)`) hashed via `hmac_sha256(salt, engagement_id) % 20` so Posture B engagements retain shard affinity while keeping peak load at `<=12 RPM/shard` (`3 RPM/shard` off-peak, comfortably sustaining `30m` TTL warmth).
3. **Seasonal Baseline PTU-M + Immutable-Snapshot APIM Spillover:**
   - Reserve `110 PTUs` Data Zone `PTU-M` for the 10-month `60 RPM` steady baseline (`330,000` Norm TPM at `5,500` Norm Tokens/call cached) and absorb the 2-month `240 RPM` filing cliff (`4.752M` burst calls) via APIM `429 Retry-After` circuit-breaker spillover to Standard PAYG.
   - Pin both primary PTU-M and spillover Standard deployments to exact dated snapshot `2026-09-22` with auto-upgrade disabled during active audit/filing windows (`C-WP1`).
4. **Agreed Release SLOs (`[Agree]`):** Repeat cache hit rate `>=80%`, cached input share `>=60%`, `Read/Write >=10:1`, primary PTU utilization below `60–70%` queuing saturation during steady-state load, `>=95%` human-adjudicated workpaper verdict concordance, and `100%` verifiable source-span citations (`C-WP3`).

---

## 4. Alternatives Considered & Trade-Offs (`[Arch]`)

| Option | Pros | Cons / Failure Modes | Capacity / TCO Impact (Illustrative Reference Math) | Disposition |
| :--- | :--- | :--- | :--- | :--- |
| **Option 1 (Chosen):** `gpt-6-sol` `110 PTUs` base + APIM Standard PAYG spillover + Posture A/B explicit breakpoints | Supports Posture A zero-client-cache directly on PTU-M; eliminates 10-month idle PTUs; preserves workpaper snapshot parity across legs | Requires APIM `429 Retry-After` circuit breaker, header stripping, and `Standard` burst TPM validation | **`$395,472/yr`** (`$343,200` PTU + `$52,272` PAYG burst) — saves **`71%`** vs. Option 2 and **`87%`** vs. Option 3 | **Chosen** |
| **Option 2:** `gpt-6-sol` cache-tuned Peak PTU (`440 PTUs` year-round) | Zero spillover routing complexity; uniform PTU latency during filing cliff | Leaves `330 PTUs` (`75%`) idle across 10 off-peak months | `$1,372,800/yr` (`3.47x` annual cost of Option 1) | **Rejected** |
| **Option 3:** Un-tuned Peak PTU (`0%` cache hit, `1,000 PTUs` year-round) | No prefix refactoring or key sharding required | `2.27x` higher Normalized Tokens/call (`12,500` vs. `5,500`) plus 10-month idle over-provisioning | `$3,120,000/yr` (`7.89x` annual cost of Option 1) | **Rejected** |
| **Option 4:** `gpt-5.6-terra` `PTU-M` primary + Standard spillover | `0%` cached PTU draw on pre-GPT-6 weight model | `GPT-5.6 PTU-M` does **not** support `mode: "explicit"` breakpoints `[M]`; Posture A clean-room matters would require separate Standard-only routing or dedicated subscriptions | Lower per-call cached PTU draw, but breaks single-pool Posture A enforcement and adds SKU-stripping complexity | **Rejected** |

---

## 5. Consequences, Controls & Verification Mapping

### Key Consequences

- **Positive:** Saves `71%` annual TCO vs. peak-sized cached PTUs (`87%` vs. un-tuned), satisfies Second-Line Risk zero-client-cache requirements on clean-room tiers without maintaining a separate subscription, and preserves cross-engagement `T0` hit rates while maintaining granular cost-center chargeback.
- **Negative / Operational Cost:** Engineering must refactor prompt assembly to strict `Pos 1–6` ordering with canonical `sort_keys=True` tool serialization, operate APIM `429 Retry-After` backend pools + header stripping, and maintain a metadata-only workpaper lineage envelope (`C-WP4`).

### Hub Control & Automated Kit Traceability

| Control ID | Verification Mechanism / Kit | Target Evidence Location (Customer Repo / Workspace) |
| :--- | :--- | :--- |
| `C1–C4`, `C6`, `C8`, `C11` | `pcr_lint.py` (`PCR001–PCR006`) enforced in PR CI | `.github/workflows/pcr-lint.yml` (customer repo) |
| `C5`, `C10`, `C12`, `C-WP3` | 2-pass DeepEval golden workpaper suite (`50–200` adjudicated cases) | `evals/workpaper_parity_suite.py` (customer repo) |
| `C7`, `C11`, `C13–C14` | `ptu-cache-release-gate.kql` + FinOps Chargeback KQL + `240 RPM` load test | `observability/kql/ptu-cache-release-gate.kql` (customer repo) |
| `C15`, `C-WP1`, `C-WP2`, `C-WP4` | Immutable snapshot IaC pin (`2026-09-22`), risk attestation & Readiness Record | `docs/releases/c1-c15-readiness-record.md` (customer repo) |

---

## 6. Open `[Validate]` Items & Decision Blockers (What Is Still Open)

*This ADR remains in **`Accepted (Provisional — Open [Validate])`** status until `VAL-1` through `VAL-4` are closed before Phase 3 cutover sign-off (`C15`).*

| ID | Open Item / Unverified Assumption (`[Validate]`) | Verification Probe / Kit | Owner Role | Blocking Gate | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `VAL-1` | Confirm `110 PTUs` Data Zone `gpt-6-sol` (`2026-09-22`) quota AND sufficient Data Zone Standard PAYG burst TPM quota (`>=2.0M` raw TPM headroom to cover `180 RPM` spillover × `10,500` prompt+output tokens plus `max_tokens` rate-limit estimation buffer, vs. `~990K` billed normalized TPM) in the target Azure region. | Foundry Quota Calculator + regional allocation check (`R4`) | Platform & Capacity Lead | Pre-Phase 2 IaC Provisioning | `Open` |
| `VAL-2` | Empirically verify on live `gpt-6-sol` Data Zone `PTU-M` that Posture A (`mode: "explicit"`, BP#1 at Pos 3) writes zero `Pos 4–6` tokens and achieves `>=80%` hit rate, `>=60%` cached share, and `>=10:1` R/W across `N = 20` shards. | 2-pass cache probe + `ptu-cache-release-gate.kql` | App Engineering Lead | Phase 3 `C12` Eval Gate | `Open` |
| `VAL-3` | Obtain formal Second-Line Risk & Independence sign-off on `C-WP2` (KV cache output-invariance attestation) and the Posture A vs. Posture B engagement-tier mapping. | Risk sign-off packet citing `[M]` `R1` + `C-WP1–C-WP4` | Second-Line Risk Reviewer | Pre-Cutover `C15` | `Open` |
| `VAL-4` | Execute APIM `429 Retry-After` circuit-breaker failover drill at `240 RPM` confirming zero mid-stream SSE replay corruption, preserved `prompt_cache_key`, stripped `x-cost-center` header, and identical `2026-09-22` snapshot response headers across legs. | Layer 5 peak load test + APIM diagnostic trace inspection | Platform & APIM Lead | Phase 3 `C13` Load Gate | `Open` |

---

## 7. Revisit & Supersede Triggers

Re-open or supersede `ADR-001` if any of the following events occur:

1. **Model Wave / Upgrade to `gpt-6.1-sol` or `gpt-6.2-sol` (`2026-11-17`):** Upgrading from `gpt-6-sol` (`0.10x` cached read) to `gpt-6.1-sol` or `gpt-6.2-sol` (`0.05x` cached read) halves cached-read PTU consumption, requires Responses API for function tools (`[M]`), and warrants PTU re-sizing (`C14`) plus new workpaper concordance validation (`C-WP3`).
2. **Long-Context Tier Crossing (`>272K` input tokens):** If engagement bundles push input tokens past `272K`, GPT-6 normalized weights step up to `2.0x` input / `0.2x` cached read / `2.5x` (`30m`) or `5.0x` (`12h`) write / `7.5x` output `[M]`, invalidating the `110 PTUs` baseline math.
3. **Baseline Demand Shift:** If rolling 30-day off-peak P90 sustained demand exceeds `~42 RPM` (pushing `110 PTUs` above `~70%` sustained queuing saturation, vs. the `60 RPM` / `100%` baseline spillover ceiling) or filing-cliff spillover exceeds `25%` of annual total token spend, recalculate the baseline PTU reservation increment.
4. **Snapshot Retirement or Regulatory Change:** Microsoft announces retirement of `gpt-6-sol` (`2026-09-22`), or a client MSA mandates single-tenant subscription isolation rather than Posture A `explicit` mode.

---

## 8. References & Evidence Links

- **Microsoft Learn (`[M]`):**
  - R1 · Prompt caching in Azure OpenAI: <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching>
  - R2 · Azure OpenAI Service pricing: <https://azure.microsoft.com/en-us/pricing/details/azure-openai/>
  - R3 · Determine PTU sizing for a workload: <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/provisioned-throughput-sizing>
  - R4 · Foundry Models region & provisioned availability: <https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability?pivots=provisioned>
  - R5 · Azure OpenAI reasoning models: <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reasoning#preserve-reasoning-across-calls>
  - R6 · Multi-backend Azure OpenAI gateway pattern: <https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/generative-ai-gateway-multiple-models>
- **Frontier LLM Inference Economics Reference:**
  - Prompt Caching & PTU Readiness Playbook: `/playbooks/prompt-caching/start/01-executive-thesis`
  - Workload Profile · Regulated Multi-Engagement & Compliance Platforms: `/playbooks/prompt-caching/profiles/regulated-multi-engagement`
  - Copy-Ready Kits (`pcr_lint.py`, `ptu-cache-release-gate.kql`): `/papers/engineering-kits`
- **Target Repo Artifacts (Populate in Target Repo):**
  - `docs/releases/c1-c15-readiness-record.md` *(target application repo)*
  - `infra/apim/foundry-spillover-policy.xml` *(target application repo)*

---
title: 15 · Verification Matrix & Official Sources
description: Specification verification register separating Microsoft Learn verified rules from subscription-level empirical checks, plus authoritative source links.
---

# 15 · Verification Matrix & Official Microsoft Sources

<PageBrief
  stepLabel="VERIFICATION REGISTER · 15"
  readTime="3 min read"
  problem="Production architecture reviews require clarity on which behaviors are published Microsoft Learn guarantees versus regional checks to run in a target subscription."
  takeaway="Every [M] platform claim in this playbook maps directly to authoritative Microsoft Learn / Azure Pricing URLs (R1–R6), separated from [Validate] probes."
  csaUse="Reference links R1–R6 directly to verify sizing formulas, breakpoint limits, retention rules, and isolation guarantees."
/>

*Last verified against published Microsoft Learn and OpenAI documentation: **2026-12-05**.*

## 1. Technical Specification Verification Matrix

| Technical Specification | Status | Authoritative Detail / Verification Note |
| :--- | :--- | :--- |
| **Minimum prefix, 128-token rounding & `5.5` retention default** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | Minimum prefix is **1,024 tokens**. The 128-token rounding on `<=5.5` **does not apply to GPT-5.6+**. Extended `24h` retention is default on `gpt-5.5` (`in_memory` on `<=5.4`); `5.6+` uses `ttl` (`30m` default, `12h` on Responses &amp; Decisions API). |
| **Maximum explicit breakpoints, read/write limits & pre-5.6 HTTP `400`** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | Up to **4 new cache writes**/request (3 explicit in `implicit` mode; 4 in `explicit` mode) and **50 read breakpoints**. Pre-5.6 models return HTTP `400` if sent `prompt_cache_options` or `prompt_cache_breakpoint`. |
| **Breakpoint support on PTU-M & `272K` long-context boundary** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | GPT-5.6 PTU-M supports automatic prefix caching + `prompt_cache_key`, **not breakpoints**. GPT-6, GPT-6.1, and **GPT-6.2 (`gpt-6.2-sol` / `gpt-6.2-astra`)** support breakpoints on PTU-M; long-context normalized weights (`2.0x` input, `0.2x`/`0.1x` read, `2.5x`/`5.0x` write, `7.5x` output) apply above **272K input tokens**. |
| **`gpt-6.2-sol` & `gpt-6.2-astra` (`2026-11-17`) PTU parameters** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | Published in Learn PTU sizing tables (`2026-12-05`): **`gpt-6.2-sol`** = `2,950` Norm TPM/PTU (`99% > 50 TPS`), **`gpt-6.2-astra`** = `750` Norm TPM/PTU (`99% > 40 TPS`), Global/DZ `15 min / 5 step`, Regional `25 min / 25 step`, `0.05x` short-context cached read weight, `1.25x` (`30m`) / `2.50x` (`12h`) write weights. |
| **Structured output schemas (`response_format`), role rules &amp; `reasoning.context`** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | `response_format` is prepended to the system message. Never send both a `system` message and a `developer` message in the same API request. **`gpt-5.6` and `gpt-6` families default `reasoning.context` to `all_turns`** (was `current_turn` on `5.4`/`5.5`), increasing multi-turn tokens unless set to `current_turn`. |
| **Function tools &amp; Responses API vs. Chat Completions** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | **`gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.2-astra`, and `gpt-6.2-sol`** support function tools **only on the Responses API** (Chat Completions fails and rejects `reasoning_effort="none"`). `gpt-6-sol/luna` &amp; `6.1-terra` allow Chat Completions tools only with `reasoning_effort="none"`; `gpt-5.6-*` allows omitted or `"none"`. |
| **Responses/Decisions API &amp; Nov 1, 2026 write billing** | <span class="ev-badge ev-m">[M] Verified in Learn</span> | Responses, Chat Completions, and Decisions APIs support `prompt_cache_options` and `prompt_cache_breakpoint` on 5.6+; `12h` TTL is supported on Responses &amp; Decisions API and `12h` cache-write billing took effect **November 1, 2026**. |
| **Endpoint cache-hit verification & burst Standard TPM behavior** | <span class="ev-badge ev-val">[Validate in Sub]</span> | Run the 2-pass cache probe ([Chapter 11](./validate/11-seven-layer-gates)) on every target deployment/endpoint (`sol`, `terra`, `luna`, `astra`) and benchmark burst TPM throttling behavior on Standard spillover legs. |
| **Regional PTU-M vs. Standard availability & Regional PTU minimums** | <span class="ev-badge ev-val">[Validate in Sub]</span> | Verify regional availability and minimum PTUs in your target Azure region via Foundry Quota calculator (Global/DZ min is `15`; Regional minimums vary by model: `15` on `5.6-*`/`6-sol`/`6-luna`, `25` on `6-astra`/`6.1-sol`/`6.2-sol`/`6.2-astra`). |

## 2. Authoritative Microsoft & OpenAI Reference Register

- **R1 · Prompt caching in Azure OpenAI (`[M]`):** <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching>  
  Specification for `prompt_cache_key` (`~15 RPM` threshold on pre-GPT-5.6 models), `prompt_cache_options` (`implicit`/`explicit`, `ttl: 30m|12h`), `prompt_cache_breakpoint` across Responses, Chat Completions, and Decisions APIs (4 writes / 50 reads), HTTP `400` on pre-5.6, and PTU-M rules.
- **R2 · Azure OpenAI Service pricing (`[M]`):** <https://azure.microsoft.com/en-us/pricing/details/azure-openai/>  
  Standard discounted cached-input rates, short (`<=272K`) vs. long (`>272K`) context tiers, Provisioned minimum PTU table, and TTL cache-write charges (`12h` write billing effective Nov 1, 2026).
- **R3 · Determine PTU sizing for a workload (`[M]`):** <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/provisioned-throughput-sizing>  
  Per-model Input TPM per PTU and min/increment tables for `gpt-5.6-luna/terra/sol`, `gpt-6-astra/sol/luna`, `gpt-6.1-sol`, and **`gpt-6.2-sol` / `gpt-6.2-astra` (`2026-11-17`)**; 100% cache deduction vs. normalized token weights (`30m` & `12h` writes, `<=272K` & `>272K`).
- **R4 · Foundry Models region & provisioned availability (`[M]`):** <https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability?pivots=provisioned>  
  Regional availability matrix for Global Provisioned, Data Zone Provisioned, and Regional Provisioned (PTU-M) deployments.
- **R5 · Azure OpenAI reasoning models (`[M]`):** <https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reasoning#preserve-reasoning-across-calls>  
  Documents `reasoning.context` (`all_turns` default on `gpt-5.6` and `gpt-6` vs. `current_turn` on `5.4`/`5.5`), the rule against mixing `system` and `developer` roles in one request, and Responses-only function tool support on `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.2-astra`, and `gpt-6.2-sol`; see also [Microsoft Q&A #5942997](https://learn.microsoft.com/en-us/answers/questions/5942997/gpt-5-6-implicit-prompt-caching-and-explicit-promp).
- **R6 · Use a gateway in front of multiple model deployments (`[M]`):** <https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/generative-ai-gateway-multiple-models>  
  Azure Architecture Center reference pattern for Azure API Management PTU-to-Standard spillover, token rate limiting, and OpenTelemetry / Application Insights `gen_ai.*` telemetry.

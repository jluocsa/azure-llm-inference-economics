---
title: Interactive PTU, Cache Break-Even & Seasonal Economics Simulator
description: Browser-native Microsoft Foundry PTU capacity, cache-shard, 30m/12h TTL break-even, and seasonal APIM spillover simulator covering GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2.
---

# Interactive PTU, Cache Break-Even & Seasonal Economics Simulator

<PageBrief
  stepLabel="LIVE BROWSER SIMULATOR · ZERO TELEMETRY"
  readTime="Interactive"
  problem="Estimating PTU reservations across pre-GPT-6 and GPT-6/6.1/6.2 normalized-token regimes—plus 30m vs. 12h cache-write fees and seasonal surges—is error-prone in static spreadsheets."
  takeaway="Model all 9 official Foundry models (including GPT-6.2 Sol & Astra) across Global/Data Zone and Regional increments, verify write/read break-even C(k), and share scenario links directly."
  csaUse="Select a preset or enter your own RPM, prompt shape, TTL, and seasonal cliff parameters below, then copy the Markdown sizing summary or shareable URL into your ADR."
/>

<div id="ptu">
  <PtuCalculator />
</div>

## Official Microsoft Learn Parameters Used by This Simulator `[M]`

*Verified against [Determine PTU sizing for a workload](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/provisioned-throughput-sizing) and [Prompt caching in Azure OpenAI](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching) on **2026-12-05**.*

| Model & Snapshot | Regime | Input / Norm TPM per PTU | Global/DZ Min &amp; Step | Regional Min &amp; Step | Short-Context Weights (`In / Read / 30m W / 12h W / Out`) | Latency Target | PTU-M Breakpoints |
| :--- | :--- | ---: | :---: | :---: | :--- | :---: | :---: |
| `gpt-5.6-luna` (`2026-07-09`) | Pre-GPT-6 | 30,000 | `15 / 5` | `15 / 5` | `1.0 / 0.0 / — / — / 6.0` | `99% > 100 TPS` | No |
| `gpt-5.6-terra` (`2026-07-09`) | Pre-GPT-6 | 3,000 | `15 / 5` | `15 / 5` | `1.0 / 0.0 / — / — / 6.0` | `99% > 70 TPS` | No |
| `gpt-5.6-sol` (`2026-07-09`) | Pre-GPT-6 | 1,200 | `15 / 5` | `15 / 5` | `1.0 / 0.0 / — / — / 6.0` | `99% > 80 TPS` | No |
| `gpt-6-astra` (`2026-09-03`) | Normalized | 600 | `15 / 5` | `25 / 25` | `1.0 / 0.10 / 1.25 / 2.50 / 5.0` | `99% > 40 TPS` | Yes |
| `gpt-6-sol` (`2026-09-22`) | Normalized | 3,000 | `15 / 5` | `15 / 5` | `1.0 / 0.10 / 1.25 / 2.50 / 5.0` | `99% > 80 TPS` | Yes |
| `gpt-6-luna` (`2026-09-22`) | Normalized | 59,400 | `15 / 5` | `15 / 5` | `1.0 / 0.10 / 1.25 / 2.50 / 5.0` | `99% > 100 TPS` | Yes |
| `gpt-6.1-sol` (`2026-09-29`) | Normalized | 3,000 | `15 / 5` | `25 / 25` | `1.0 / 0.05 / 1.25 / 2.50 / 5.0` | `99% > 50 TPS` | Yes |
| **`gpt-6.2-sol` (`2026-11-17`)** | Normalized | **2,950** | `15 / 5` | `25 / 25` | `1.0 / 0.05 / 1.25 / 2.50 / 5.0` | `99% > 50 TPS` | Yes |
| **`gpt-6.2-astra` (`2026-11-17`)** | Normalized | **750** | `15 / 5` | `25 / 25` | `1.0 / 0.05 / 1.25 / 2.50 / 5.0` | `99% > 40 TPS` | Yes |

*Modeling note (`[Arch]`):* The interactive simulator evaluates short-context (`<=272K`) token weights and models seasonal APIM PAYG spillover with a conservative `0.55` sustained burst duty-cycle factor across peak surge months (yielding `~68%` annual TCO savings on the `4×` 2-month filing-cliff preset, vs. `~71%` under the `10 hr/day` business-day schedule in the [Regulated Profile](/playbooks/prompt-caching/profiles/regulated-multi-engagement#3-seasonal-filing-cliff-deal-sprint-ptu-economics)).

## Deep-Dive Chapters & Companion Kits

- [04 · Deployment SKU Boundary & Two-Regime PTU Math](/playbooks/prompt-caching/qualify/04-ptu-sizing-math)
- [06 · Cache Write vs. Cache Read Break-Even Economics](/playbooks/prompt-caching/qualify/06-breakeven-economics)
- [Regulated Multi-Engagement FinOps, Chargeback KQL & Filing-Cliff Math](/playbooks/prompt-caching/profiles/regulated-multi-engagement)
- [ADR Kit · Template & Sanitized ADR-001 Example](/papers/architecture-decision-records)
- [MIT Kits · pcr_lint.py & Two-Regime App Insights KQL Gate](/papers/engineering-kits)

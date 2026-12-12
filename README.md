# Frontier LLM Inference Economics on Azure

**Prompt caching architecture, two-regime PTU sizing (GPT-5.6 through GPT-6.2), write/read TTL break-even math, regulated FinOps chargeback, ADR templates, and executable MIT CI/KQL release gates for Microsoft Foundry.**

[![Live Docs & Simulator](https://img.shields.io/badge/Live_Docs_%26_Simulator-GitHub_Pages-0078d4?style=flat-square)](https://jluocsa.github.io/azure-llm-inference-economics/)
[![Interactive Calculator](https://img.shields.io/badge/PTU_%26_Economics_Simulator-9_Foundry_Models-0f766e?style=flat-square)](https://jluocsa.github.io/azure-llm-inference-economics/calculator/)
[![Microsoft Learn Verified](https://img.shields.io/badge/Microsoft_Learn_Verified-2026--12--05-2563eb?style=flat-square)](https://jluocsa.github.io/azure-llm-inference-economics/playbooks/prompt-caching/sources)
[![License: MIT & CC BY 4.0](https://img.shields.io/badge/License-MIT_%2F_CC_BY_4.0-475569?style=flat-square)](LICENSE)

---

### Watch the 1:28 Overview Trailer

[![Watch the 1:28 Frontier LLM Inference Economics Overview Trailer](docs/public/video/readme-video-card.png)](https://jluocsa.github.io/azure-llm-inference-economics/#trailer)

> Direct browser playback with sound, live calculator proof, and synchronized captions on the [live site](https://jluocsa.github.io/azure-llm-inference-economics/#trailer) — or [stream / download the 1080p MP4 directly](https://jluocsa.github.io/azure-llm-inference-economics/video/azure-llm-inference-economics-trailer.mp4?v=1).

---

## Why This Repository Exists

Migrating stateless enterprise agents from `gpt-4.x` or `o3-mini` onto **GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2** on Microsoft Foundry changes the economics of every prompt turn:

- **Two PTU accounting regimes:** Pre-GPT-6 (`gpt-5.6-*`) deducts cached input tokens **100%** from PTU capacity (with **no explicit breakpoints** on PTU-M), whereas **GPT-6, GPT-6.1, and GPT-6.2** support explicit PTU-M breakpoints and account for cached reads (`0.10×` / `0.05×`), `30m` writes (`1.25×`), and `12h` writes (`2.50×`, billed since Nov 1, 2026) via normalized token weights.
- **Prefix regressions spike PTUs:** On a modeled 100 RPM `gpt-5.6-terra` workload (`10,000` input / `500` output tokens), dropping cache reuse from `80%` to `0%` increases required capacity from **`170` to `435 PTUs`** (**`2.56×`**, 5-PTU increment).
- **Write/read break-even depends on TTL:** `30m` writes (`1.25×`) break even after **`k = 1` read**, while `12h` writes (`2.50×`) require **`k ≥ 2` reads** (`C(1) = 1.275×` is still a net write penalty).
- **Seasonal surges punish peak-sized reservations:** Pairing an off-peak baseline PTU reservation with **APIM `429 Retry-After` Standard PAYG spillover** models **`~71%` annual capacity TCO savings** across a `4×`, 2-month statutory filing cliff.

Every platform claim is separated into four explicit evidence tiers (`[M]` Microsoft Learn spec · `[Arch]` worked architecture & capacity model · `[Agree]` target release SLO · `[Validate]` subscription-level check).

---

## What You Can Reuse Today

| Artifact | What It Solves | Direct Link |
| :--- | :--- | :--- |
| **Interactive PTU & Economics Simulator** | 100% client-side browser simulator (zero telemetry, zero backend; no workload inputs leave your device) covering **9 Foundry models** (`gpt-5.6-*`, `gpt-6-*`, `gpt-6.1-sol`, **`gpt-6.2-sol`**, **`gpt-6.2-astra`**), Global/DZ vs. Regional steps, `30m`/`12h` TTL `C(k)` break-even, defensive `>15 RPM` shards, and seasonal spillover. | [Open Simulator](https://jluocsa.github.io/azure-llm-inference-economics/calculator/) |
| **15-Chapter Inference Economics Playbook** | Complete cutover guide: stateless hydration, `Pos 1–6` prefix taxonomy, 6 cache-breaking anti-patterns, `>15 RPM` sharding, APIM spillover, and 7-layer release gates. | [Start Chapter 01](https://jluocsa.github.io/azure-llm-inference-economics/playbooks/prompt-caching/start/01-executive-thesis) |
| **Regulated Multi-Engagement FinOps Profile** | Ethical-wall isolation (`Posture A` zero-client KV vs. `Posture B`), out-of-band `x-cost-center` chargeback KQL, `71%` seasonal filing-cliff math, and `C-WP1–C-WP4` workpaper controls. | [Read Regulated Profile](https://jluocsa.github.io/azure-llm-inference-economics/playbooks/prompt-caching/profiles/regulated-multi-engagement) |
| **`pcr_lint.py` Static CI Gate + GitHub Action** | Zero-dependency Python 3 AST/regex linter (`PCR001–PCR006`) blocking Pos-1 timestamps, unsorted `tools[]`, high-cardinality cache keys, and invalid `5.6` PTU-M breakpoints. | [`docs/public/kits/pcr_lint.py`](docs/public/kits/pcr_lint.py) · [`action.yml`](action.yml) |
| **Two-Regime Application Insights KQL Gate** | Computes deployment-wide `DeployPeakNormTPM` and per-shard hit/share/read-write SLOs across pre-GPT-6, GPT-6, GPT-6.1, and GPT-6.2 (`30m` & `12h` writes). | [`docs/public/kits/ptu-cache-release-gate.kql`](docs/public/kits/ptu-cache-release-gate.kql) |
| **ADR Kit (`adr-template.md` + `ADR-001`)** | Target-repo Architecture Decision Record template with 4-state provisional `[Validate]` lifecycle plus a complete sanitized ethical-wall & spillover ADR-001 example. | [Open ADR Kit](https://jluocsa.github.io/azure-llm-inference-economics/papers/architecture-decision-records) |
| **White Paper & `C1–C15` PR Checklist** | Single-page print/PDF architecture brief and 1-click copyable `.github/pull_request_template.md` cutover sign-off gate. | [Read White Paper](https://jluocsa.github.io/azure-llm-inference-economics/papers/foundry-prompt-caching-gpt56-whitepaper) |

---

## Quick Start: Drop `PCR001–PCR006` Into Your CI

```yaml
# .github/workflows/pcr-lint.yml
name: Prompt Caching Readiness Gate
on: [pull_request]
jobs:
  pcr-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: jluocsa/azure-llm-inference-economics@v1 # or pin @v1.0.0 for immutable releases
        with:
          paths: './src'
```

Or run the zero-dependency script locally:

```bash
python3 docs/public/kits/pcr_lint.py --self-test
python3 docs/public/kits/pcr_lint.py ./src --json
```

---

## Local Development & Verification

```bash
npm ci
npm run verify          # sanitization + pcr_lint self-test + calculator unit tests + VitePress build + link integrity
npm run check:pr-agent  # PR ARB reviewer, ship CLI & git pre-push hook self-tests
npm run docs:dev        # local VitePress dev server
npm run ship -- "feat(scope): short summary" --watch   # Branch -> PR -> ARB Review -> Approve -> Merge -> Pages
```

---

## Companion Repository

Looking for broader multi-region BCP failover drills, sandboxed agent governance, and enterprise AI data-plane blueprints alongside inference economics? See the companion open-source hub: **[Enterprise AI Frontier Studio](https://jluocsa.github.io/enterprise-ai-frontier-studio/)**.

---

## Licensing

- **Documentation, architecture guides & white paper:** [CC BY 4.0](LICENSE-DOCS)
- **Calculators, Python CLI linter, KQL queries, GitHub Action & ADR templates:** [MIT License](LICENSE)

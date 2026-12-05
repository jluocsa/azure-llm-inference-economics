# Changelog

All notable changes to **Frontier LLM Inference Economics on Azure** are documented in this file.

## [1.0.0] — 2026-12-05

### Added
- Dedicated VitePress documentation hub and browser-only **Two-Regime PTU & Inference Economics Calculator** covering **9 Microsoft Foundry models**: `gpt-5.6-terra`, `gpt-5.6-sol`, `gpt-5.6-luna`, `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-6.1-sol`, **`gpt-6.2-sol` (`2026-11-17`)**, and **`gpt-6.2-astra` (`2026-11-17`)**.
- Live **`30m` (`1.25x`) vs. `12h` (`2.50x`) TTL write-weight modeling** with real-time `C(k)` effective prefix weight and minimum break-even read (`k_min`) calculations.
- **Global / Data Zone vs. Regional** PTU deployment minimum and scale-increment selector matching live Microsoft Learn tables (`2026-12-05`).
- **Seasonal Filing-Cliff Hybrid PTU + APIM PAYG Spillover** simulator and unit test suite (`scripts/check-ptu-calculator.test.mjs`).
- Complete 15-chapter Prompt Caching & PTU Readiness Playbook, Regulated Multi-Engagement & FinOps Profile (`Posture A/B` ethical walls, out-of-band chargeback KQL, `C-WP1–C-WP4` workpaper controls), consolidated print-ready White Paper, `C1–C15` PR checklist, and **Pilot ADR Kit (`adr-template.md` + `ADR-001`)**.
- Hardened zero-dependency MIT `pcr_lint.py` (with `--self-test` + composite GitHub Action `action.yml`) and upgraded two-regime Application Insights KQL release gate (`ptu-cache-release-gate.kql`) covering GPT-5.6, GPT-6, GPT-6.1, and **GPT-6.2**.
- Deterministic 1080p LinkedIn overview trailer (`npm run video:linkedin`) with live calculator captures, neural voiceover, burned-in captions, `.srt`/`.vtt`, and 1200×630 OpenGraph card (`npm run cards:build`).

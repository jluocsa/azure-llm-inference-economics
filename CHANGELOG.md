# Changelog

All notable changes to **Frontier LLM Inference Economics on Azure** are documented in this file.

## [1.0.0] — 2026-12-05

### Added
- Dedicated VitePress documentation hub (zero third-party telemetry) and browser-only **Two-Regime PTU & Inference Economics Calculator** covering **9 Microsoft Foundry models**: `gpt-5.6-terra`, `gpt-5.6-sol`, `gpt-5.6-luna`, `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-6.1-sol`, **`gpt-6.2-sol` (`2026-11-17`)**, and **`gpt-6.2-astra` (`2026-11-17`)**.
- Live **`30m` (`1.25x`) vs. `12h` (`2.50x`) TTL write-weight modeling** with real-time `C(k)` effective prefix weight, net write-penalty alerts, and minimum break-even read (`k_min`) calculations.
- **Global / Data Zone vs. Regional** PTU deployment minimum and scale-increment selector matching live Microsoft Learn tables (`2026-12-05`).
- **Seasonal Filing-Cliff Hybrid PTU + APIM PAYG Spillover** simulator (`0.55` sustained burst duty-cycle model) and unit test suite (`scripts/check-ptu-calculator.test.mjs`).
- Complete 15-chapter Prompt Caching & PTU Readiness Playbook (including Responses-only function-calling constraints for `gpt-6-astra`, `gpt-6.1-sol`, and `gpt-6.2-*`), Regulated Multi-Engagement & FinOps Profile (`Posture A/B` ethical walls, out-of-band chargeback KQL, `71%` seasonal filing-cliff math, `C-WP1–C-WP4` workpaper controls), consolidated print-ready White Paper, `C1–C15` PR checklist, and **Pilot ADR Kit (`adr-template.md` + `ADR-001`)**.
- Hardened zero-dependency MIT `pcr_lint.py` (with `--self-test`, dotted & hyphenated deployment-name support, and cross-OS composite GitHub Action `action.yml` ready for `@v1` / `@v1.0.0`), upgraded two-regime Application Insights KQL release gate (`ptu-cache-release-gate.kql` covering short `<=272K` & long `>272K` context, `30m`/`12h` writes, and dotted/hyphenated GPT-6.1/6.2 deployments), and automated kit/Action regression tests (`scripts/check-kits-and-action.test.mjs`).
- Deterministic 1080p mobile-universal LinkedIn overview trailer (`npm run video:linkedin`) with live calculator captures, neural voiceover, burned-in captions, `.srt`/`.vtt`, and 1200×630 OpenGraph / 1920×1080 README cards (`npm run cards:build`).

---
title: 06 · Cache Write/Read Break-Even Economics
description: Mathematical break-even analysis balancing 1.25x (30m) and 2.50x (12h) cache-write weights against 0.10x / 0.05x cached-read weights across GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2.
---

# 06 · Cache Write vs. Cache Read Break-Even Economics

<PageBrief
  stage="qualify"
  readTime="3 min read"
  problem="GPT-5.6+ cache-write fees (1.25× for 30m; 2.50× for 12h) raise questions about whether prompt caching could cost more than uncached calls."
  takeaway="Just ONE subsequent read (k = 1) pays back 30m writes (−32.5% to −35%), whereas 12h writes require k ≥ 2 reads; at a 10:1 target gate, 30m prefix cost drops 80%–84%."
  csaUse="Use the break-even curve below to verify that write penalties occur only on 0:1 misses or under-reused 12h TTL prefixes."
/>

Because GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2 introduce explicit cache-write billing (including `12h` write billing effective November 1, 2026) and normalized PTU weights <span class="ev-badge ev-m">[M]</span>, architecture teams must verify that cached prefixes are read enough times within their TTL to amortize the initial write premium.

<div class="arch-diagram">
  <svg viewBox="0 0 760 144" role="img" aria-labelledby="be-title be-desc" font-family="Segoe UI, Inter, -apple-system, sans-serif">
    <title id="be-title">Cache Read-to-Write Amortization Progression (30m TTL)</title>
    <desc id="be-desc">Shows 30m TTL effective prefix token weight dropping from 1.25x (+25% penalty at 0 reads) to 0.675x (-32.5% at 1 read), 0.330x (-67% at 4 reads), 0.205x (-79.5% at 10 reads gate target), and 0.144x (-85.6% at 25+ reads) on GPT-6, and down to 0.096x (-90.4%) on GPT-6.1 / 6.2.</desc>
    <defs><marker id="be-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#0f766e"/></marker></defs>
    <rect x="8" y="14" width="132" height="90" rx="6" fill="#fef2f2" stroke="#dc2626" stroke-width="1.3"/>
    <text x="16" y="33" font-size="9.1" font-weight="700" fill="#991b1b">0 Reads (0:1 Miss)</text>
    <text x="16" y="49" font-size="8.2" fill="#475569">1.25x effective wt</text>
    <text x="16" y="62" font-size="8.2" fill="#475569">Writes never reused</text>
    <text x="16" y="75" font-size="8.2" fill="#475569">Disable explicit write</text>
    <text x="16" y="94" font-size="7.8" font-weight="700" fill="#b91c1c">[+25% Write Penalty]</text>
    <path d="M140 59 H158" stroke="#0f766e" stroke-width="1.7" marker-end="url(#be-arr)"/>
    <rect x="162" y="14" width="134" height="90" rx="6" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.4"/>
    <text x="170" y="33" font-size="9.1" font-weight="700" fill="#183e62">1 Read (1:1 Hit)</text>
    <text x="170" y="49" font-size="8.2" fill="#334e68">0.675x (GPT-6) /</text>
    <text x="170" y="62" font-size="8.2" fill="#334e68">0.650x (6.1 / 6.2)</text>
    <text x="170" y="75" font-size="8.2" fill="#334e68">30m instant payback</text>
    <text x="170" y="94" font-size="7.8" font-weight="700" fill="#1d4ed8">[&minus;32.5% to &minus;35% Net]</text>
    <path d="M296 59 H314" stroke="#0f766e" stroke-width="1.7" marker-end="url(#be-arr)"/>
    <rect x="318" y="14" width="134" height="90" rx="6" fill="#edf3fb" stroke="#5b87b2" stroke-width="1.4"/>
    <text x="326" y="33" font-size="9.1" font-weight="700" fill="#183e62">4 Reads (4:1 Chat)</text>
    <text x="326" y="49" font-size="8.2" fill="#334e68">0.330x (GPT-6) /</text>
    <text x="326" y="62" font-size="8.2" fill="#334e68">0.290x (6.1 / 6.2)</text>
    <text x="326" y="75" font-size="8.2" fill="#334e68">5-turn user session</text>
    <text x="326" y="94" font-size="7.8" font-weight="700" fill="#1d4ed8">[&minus;67% to &minus;71% Net]</text>
    <path d="M452 59 H470" stroke="#0f766e" stroke-width="1.7" marker-end="url(#be-arr)"/>
    <rect x="474" y="14" width="134" height="90" rx="6" fill="#eaf4f5" stroke="#0f766e" stroke-width="1.5"/>
    <text x="482" y="33" font-size="9.1" font-weight="700" fill="#115e59">10 Reads (Gate SLO)</text>
    <text x="482" y="49" font-size="8.2" fill="#334e68">0.205x (GPT-6) /</text>
    <text x="482" y="62" font-size="8.2" fill="#334e68">0.159x (6.1 / 6.2)</text>
    <text x="482" y="75" font-size="8.2" fill="#334e68">5&times;–6&times; compression</text>
    <text x="482" y="94" font-size="7.8" font-weight="700" fill="#0f766e">[&minus;80% to &minus;84% Net]</text>
    <path d="M608 59 H626" stroke="#0f766e" stroke-width="1.7" marker-end="url(#be-arr)"/>
    <rect x="630" y="14" width="122" height="90" rx="6" fill="#eaf4f5" stroke="#0f766e" stroke-width="1.5"/>
    <text x="638" y="33" font-size="9.1" font-weight="700" fill="#115e59">25+ Reads (Batch)</text>
    <text x="638" y="49" font-size="8.2" fill="#334e68">0.144x (GPT-6) /</text>
    <text x="638" y="62" font-size="8.2" fill="#334e68">0.096x (6.1 / 6.2)</text>
    <text x="638" y="75" font-size="8.2" fill="#334e68">Evaluate 12h TTL</text>
    <text x="638" y="94" font-size="7.8" font-weight="700" fill="#0f766e">[Up to &minus;90.4% Net]</text>
    <text x="10" y="130" font-size="8.4" fill="#526c80">30m TTL breaks even at k = 1 read (12h TTL requires k &ge; 2 reads); our production gate targets k &ge; 10 reads per write.</text>
  </svg>
</div>

## Mathematical Break-Even Formula `[M]`

For a reusable prefix of `P >= 1,024` tokens written once at short-context (`<=272K`) normalized weight `w_write` (`1.25` for `30m` TTL or `2.50` for `12h` TTL) and read `k` subsequent times within its TTL at weight `w_read` (`0.10` on GPT-6; `0.05` on `gpt-6.1-sol`, `gpt-6.2-sol`, and `gpt-6.2-astra`), the effective normalized weight per prefix token across `k + 1` total requests is:

```text
C(k) = (w_write + k × w_read) ÷ (k + 1)
```

## Effective Prefix Cost Across Reuse Regimes (`30m` vs. `12h` TTL)

| Reuse Regime (`k` Reads per Write) | Read/Write Ratio (`k : 1`) | GPT-6 (`30m` / `1.25x`) | GPT-6.1 / 6.2 (`30m` / `1.25x`) | GPT-6.1 / 6.2 (`12h` / `2.50x`) | Architectural & FinOps Prescription |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **One-shot (`k = 0`)** | `0 : 1` (Miss) | `1.250x` (**+25%**) | `1.250x` (**+25%**) | `2.500x` (**+150%**) | **Disable caching:** set `prompt_cache_options: {"mode":"explicit"}` with zero breakpoints <span class="ev-badge ev-m">[M]</span>. |
| **Single reuse (`k = 1`)** | `1 : 1` | `0.675x` (**−32.5%**) | `0.650x` (**−35.0%**) | `1.275x` (**+27.5% penalty**) | **`30m` breaks even at `k = 1`; `12h` still loses money at `k = 1`.** |
| **Two reuses (`k = 2`)** | `2 : 1` | `0.483x` (**−51.7%**) | `0.450x` (**−55.0%**) | `0.867x` (**−13.3% net**) | **`12h` TTL reaches break-even at `k = 2` reads** (minimum `k_min = 2` for `2.50x` writes). |
| **Multi-turn (`k = 4`)** | `4 : 1` | `0.330x` (**−67.0%**) | `0.290x` (**−71.0%**) | `0.540x` (**−46.0%**) | **Use `ttl: "30m"` (default)** for active 5-turn sessions; reserve `12h` for slower inter-arrival gaps. |
| **Gate target (`k = 10`)** | `10 : 1` <span class="ev-badge ev-agree">[Agree]</span> | `0.205x` (**−79.5%**) | `0.159x` (**−84.1%**) | `0.273x` (**−72.7%**) | **Production gate baseline:** unlocks `~5×–6×` prefix compression across shared `T0/L2` prefixes. |
| **Cross-day batch (`k >= 25`)** | `25 : 1+` | `0.144x` (**−85.6%**) | `0.096x` (**−90.4%**) | `0.144x` (**−85.6%**) | **`ttl: "12h"` (Responses / Decisions API)** shines when inter-arrival gaps exceed 30 minutes. |

::: info FinOps Takeaway
Break-even requires **`k = 1` read** on `30m` TTL (`1.25x` write) and **`k = 2` reads** on `12h` TTL (`2.50x` write, billed since Nov 1, 2026). Test both TTL modes interactively in the [Two-Regime PTU & Economics Simulator](/calculator/).
:::

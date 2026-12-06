<script setup lang="ts">
import { withBase } from 'vitepress'
import IntroVideoShowcase from './IntroVideoShowcase.vue'

const heroStack = [
  {
    layer: 'Layer 1 · Prefix & Wire Mechanics',
    title: 'Pos 1–6 Prefix Order & >15 RPM Key Sharding',
    meta: 'T0 → L2 → L1 → Tail · Sorted tools[] · Breakpoint limits (4 write / 50 read)',
    href: '/playbooks/prompt-caching/design/07-prefix-taxonomy',
    pill: '15 Ch Guide',
  },
  {
    layer: 'Layer 2 · Two-Regime PTU Math',
    title: 'GPT-5.6 vs. GPT-6 / 6.1 / 6.2 Normalized Sizing',
    meta: '9 Foundry models · 30m (1.25×) vs. 12h (2.50×) TTL break-even · Global/DZ & Regional',
    href: '/calculator/',
    pill: 'Live Sim',
  },
  {
    layer: 'Layer 3 · Regulated FinOps & Spillover',
    title: 'Ethical Walls, Chargeback KQL & Filing Cliffs',
    meta: 'Posture A (0 client KV) vs. Posture B · Out-of-band FinOps · APIM 429 spillover',
    href: '/playbooks/prompt-caching/profiles/regulated-multi-engagement',
    pill: 'FinOps',
  },
  {
    layer: 'Layer 4 · Decision Records & Release Gates',
    title: 'PCR001–006 Linter, KQL Gate & ADR-001 Kit',
    meta: 'Zero-dependency Python CLI + GitHub Action (@v1) · App Insights KQL · C1–C15 & ADR template',
    href: '/papers/',
    pill: 'MIT Kits',
  },
]

const kpis = [
  {
    metric: '2.56×',
    unit: 'Modeled PTU Spike Avoided',
    detail: '170 PTUs at 80% cache hit vs. 435 PTUs at 0% hits on a 100 RPM gpt-5.6-terra workload (5-PTU increment).',
  },
  {
    metric: '71%',
    unit: 'Modeled Seasonal TCO Cut',
    detail: '110-PTU baseline reservation + APIM 429 Standard PAYG spillover across a 4× 2-month statutory filing cliff.',
  },
  {
    metric: 'k ≥ 1 / 2',
    unit: 'Write/Read Break-Even',
    detail: '1 read pays back 30m writes (1.25×); 2 reads pay back 12h writes (2.50×) on GPT-6 / 6.1 / 6.2.',
  },
  {
    metric: '9 Models',
    unit: 'Verified Against Learn',
    detail: 'Official Microsoft Learn PTU sizing tables covering GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2 (2026-11-17).',
  },
]

const catalog = [
  {
    badge: 'LIVE SIMULATOR · 9 MODELS',
    badgeTone: 'live',
    title: 'Two-Regime PTU, TTL Break-Even & Spillover Calculator',
    summary:
      'Browser-native calculator covering GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2 (sol & astra) across Global/Data Zone and Regional scopes, 30m vs. 12h write weights, and seasonal surges.',
    tags: ['GPT-6.2 Ready', '30m / 12h TTL', 'Zero Telemetry', 'Shareable URLs'],
    href: '/calculator/',
    cta: 'Open Economics Simulator',
    icon: 'compass',
  },
  {
    badge: 'PLAYBOOK · 15 CHAPTERS',
    badgeTone: 'paper',
    title: 'Prompt Caching & PTU Readiness Playbook (GPT-5.6–6.2)',
    summary:
      'End-to-end engineering guide covering stateless agent hydration tax, SKU breakpoint boundaries, Pos 1–6 prefix taxonomy, >15 RPM key sharding, APIM spillover, and 7-layer release gates.',
    tags: ['Stateless Agents', 'Pos 1–6 Order', 'APIM 429', '15 Chapters'],
    href: '/playbooks/prompt-caching/start/01-executive-thesis',
    cta: 'Read 15-Chapter Playbook',
    icon: 'layers',
  },
  {
    badge: 'REGULATED FINOPS PROFILE',
    badgeTone: 'profile',
    title: 'Ethical Walls, Out-of-Band Chargeback & Filing Cliffs',
    summary:
      'Security-verified Posture A (zero-client KV cache) vs. Posture B isolation, cost-center chargeback KQL without cache-key cardinality collapse, and C-WP1–C-WP4 workpaper controls.',
    tags: ['Posture A / B', 'FinOps KQL', '71% Seasonal Math', 'C-WP1–C-WP4'],
    href: '/playbooks/prompt-caching/profiles/regulated-multi-engagement',
    cta: 'Explore Regulated Profile',
    icon: 'shield',
  },
  {
    badge: 'EXECUTABLE MIT KITS',
    badgeTone: 'kit',
    title: 'PCR001–006 Static CI Linter & Two-Regime KQL Gate',
    summary:
      'Zero-dependency Python AST/regex linter with --self-test and composite GitHub Action, plus Application Insights KQL computing DeployPeakNormTPM across GPT-5.6, 6, 6.1, and 6.2.',
    tags: ['pcr_lint.py', 'GitHub Action', 'App Insights KQL', 'MIT License'],
    href: '/papers/engineering-kits',
    cta: 'Inspect Linter & KQL',
    icon: 'code',
  },
  {
    badge: 'ARCHITECTURE DECISION KIT',
    badgeTone: 'scope',
    title: 'ADR Template & Sanitized ADR-001 Reference Record',
    summary:
      'Repo-ready Architecture Decision Record template bound to [M]/[Arch]/[Agree]/[Validate] tags and a 4-state provisional lifecycle, paired with a complete ethical-wall & spillover ADR-001.',
    tags: ['adr-template.md', 'ADR-001 Example', 'Provisional Gates', 'MIT Kit'],
    href: '/papers/architecture-decision-records',
    cta: 'Open ADR Kit & Example',
    icon: 'network',
  },
  {
    badge: 'PRINT / PDF HANDOUTS',
    badgeTone: 'charter',
    title: 'Single-Page White Paper & C1–C15 Cutover PR Checklist',
    summary:
      'Consolidated architecture brief formatted for print/PDF Architecture Review Boards alongside a 1-click copyable C1–C15 pull-request cutover sign-off template.',
    tags: ['Single-Page Paper', 'Print / PDF', 'C1–C15 PR Gate', 'CC BY 4.0'],
    href: '/papers/foundry-prompt-caching-gpt56-whitepaper',
    cta: 'Read White Paper & Checklist',
    icon: 'doc',
  },
]

const workflowSteps = [
  {
    step: '01',
    when: 'Size & Model',
    title: 'Quantify Two-Regime PTU & Break-Even',
    desc: 'Plug steady RPM, token shape, TTL (30m vs. 12h), and seasonal surge into the browser simulator to compare PTU-M vs. spillover.',
    href: '/calculator/',
  },
  {
    step: '02',
    when: 'Design & Isolate',
    title: 'Enforce Pos 1–6 Order & Ethical Walls',
    desc: 'Lock response_format + T0 + sorted tools[] ahead of dynamic context, shard keys above 15 RPM, and decouple chargeback headers.',
    href: '/playbooks/prompt-caching/design/07-prefix-taxonomy',
  },
  {
    step: '03',
    when: 'Gate in CI/CD',
    title: 'Block Regressions with pcr_lint.py & Evals',
    desc: 'Run zero-dependency PCR001–006 linting on every PR plus 2-pass cache parity checks before staging cutover.',
    href: '/papers/engineering-kits',
  },
  {
    step: '04',
    when: 'Verify & Sign Off',
    title: 'Close ADRs, KQL SLOs & C1–C15 Gate',
    desc: 'Validate DeployPeakNormTPM and >=80% hit rates in App Insights, close [Validate] probes in ADR-001, and sign off C1–C15.',
    href: '/papers/migration-readiness-checklist',
  },
]

const signals = [
  {
    code: '[M] Microsoft Learn',
    title: '1. Authoritative Spec Citations',
    body: 'Every token weight, Input TPM/PTU parameter, breakpoint limit, and TTL rule cites live Microsoft Learn documentation directly (verified 2026-12-05).',
  },
  {
    code: '[Arch] Worked Economics',
    title: '2. Explicit Modeled Assumptions',
    body: 'Every capacity multiplier (2.56×) and seasonal TCO figure (71%) states its exact RPM, token shape, and pricing assumptions so you can test your own numbers.',
  },
  {
    code: '[Agree] + [Validate]',
    title: '3. Empirical Subscription Probes',
    body: 'Separates recommended target SLOs (>=80% hit rate, >=10:1 R/W) from subscription-specific regional quota and burst TPM checks to run before cutover.',
  },
  {
    code: 'npm run verify',
    title: '4. Automated Repo Quality Gates',
    body: 'Every commit verifies sanitization, pcr_lint.py self-tests, Vue calculator unit tests, VitePress production build, and rendered HTML link/anchor integrity.',
  },
]
</script>

<template>
  <div class="ms-landing">
    <!-- Hero + Reference Economics Stack -->
    <section class="ms-hero">
      <div class="ms-hero-bg" aria-hidden="true"></div>
      <div class="ms-container ms-hero-grid">
        <div class="ms-hero-copy">
          <div class="ms-eyebrow">
            <span class="ms-eyebrow-dot"></span>
            <span>MICROSOFT FOUNDRY &middot; OPEN-SOURCE INFERENCE ECONOMICS REFERENCE</span>
          </div>
          <h1 class="ms-hero-title">
            Frontier LLM Inference Economics
            <span class="ms-hero-accent">on Azure</span>
          </h1>
          <p class="ms-hero-lead">
            Practical capacity math, prompt-caching architecture, and automated release gates for
            <strong>GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2</strong> on Microsoft Foundry—helping teams avoid
            un-tuned PTU spikes, model <strong>30m vs. 12h TTL break-even</strong>, and right-size seasonal spillover
            before production cutover.
          </p>
          <div class="ms-hero-actions">
            <a class="ms-btn ms-btn-primary" :href="withBase('/calculator/')">
              <span>Launch PTU &amp; Economics Simulator</span>
              <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z"/></svg>
            </a>
            <a class="ms-btn ms-btn-secondary" :href="withBase('/playbooks/prompt-caching/start/01-executive-thesis')">
              Read 15-Chapter Playbook
            </a>
            <a class="ms-btn ms-btn-ghost" :href="withBase('/papers/')">
              White Paper, ADR &amp; Kits
            </a>
          </div>
          <div class="ms-hero-trust">
            <span class="ev-badge ev-m">[M] Learn Grounded</span>
            <span class="ev-badge ev-arch">[Arch] Modeled Math</span>
            <span class="ev-badge ev-agree">[Agree] Gate SLOs</span>
            <span class="pb-chip pb-chip-verified">
              <span class="ms-live-dot" aria-hidden="true"></span>
              <span>Learn Verified 2026-12-05 (incl. GPT-6.2)</span>
            </span>
            <a :href="withBase('/playbooks/prompt-caching/sources')" class="ms-trust-link">Sources R1–R6 &rarr;</a>
          </div>
        </div>

        <!-- Right Blueprint Panel -->
        <aside class="ms-blueprint-card" aria-label="Inference Economics Architecture Stack">
          <div class="ms-bp-header">
            <span class="ms-bp-kicker">INFERENCE ECONOMICS STACK &middot; FOUR LAYERS</span>
            <span class="ms-bp-status">MIT &amp; CC BY 4.0</span>
          </div>
          <div class="ms-bp-layers">
            <a
              v-for="item in heroStack"
              :key="item.title"
              :href="withBase(item.href)"
              class="ms-bp-row"
            >
              <div class="ms-bp-row-top">
                <span class="ms-bp-layer">{{ item.layer }}</span>
                <span class="ms-bp-pill">{{ item.pill }}</span>
              </div>
              <div class="ms-bp-title">{{ item.title }}</div>
              <div class="ms-bp-meta">{{ item.meta }}</div>
            </a>
          </div>
        </aside>
      </div>
    </section>

    <!-- Quantified Economics Strip -->
    <section class="ms-kpi-band" aria-label="Modeled Inference Economics Benchmarks">
      <div class="ms-container">
        <div class="ms-kpi-grid">
          <div v-for="k in kpis" :key="k.unit" class="ms-kpi-card">
            <div class="ms-kpi-top">
              <span class="ms-kpi-num">{{ k.metric }}</span>
              <span class="ms-kpi-unit">{{ k.unit }}</span>
            </div>
            <p class="ms-kpi-desc">{{ k.detail }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Embedded 1:28 Overview Trailer -->
    <IntroVideoShowcase />

    <!-- Core Deliverables Catalog -->
    <section class="ms-section">
      <div class="ms-container">
        <div class="ms-section-head">
          <div>
            <span class="ms-section-kicker">REFERENCE ARCHITECTURE &amp; TOOLING</span>
            <h2 class="ms-section-title">Simulator, Playbook, ADR Kit &amp; Automated Gates</h2>
          </div>
          <p class="ms-section-sub">
            Focused exclusively on Microsoft Foundry inference economics—from prompt-prefix mechanics and PTU sizing math to
            regulated FinOps chargeback and CI/KQL release verification.
          </p>
        </div>

        <div class="ms-catalog-grid">
          <a
            v-for="card in catalog"
            :key="card.title"
            :href="withBase(card.href)"
            class="ms-cat-card"
          >
            <div class="ms-cat-top">
              <span class="ms-cat-icon" aria-hidden="true">
                <svg v-if="card.icon === 'layers'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 12 10 5 10-5"/><path d="m2 16 10 5 10-5"/></svg>
                <svg v-else-if="card.icon === 'shield'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>
                <svg v-else-if="card.icon === 'doc'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/></svg>
                <svg v-else-if="card.icon === 'code'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>
                <svg v-else-if="card.icon === 'compass'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
                <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="6" height="6" rx="1"/><rect x="16" y="3" width="6" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><path d="M5 9v3h14V9M12 12v3"/></svg>
              </span>
              <span :class="['ms-cat-badge', `tone-${card.badgeTone}`]">{{ card.badge }}</span>
            </div>
            <h3 class="ms-cat-title">{{ card.title }}</h3>
            <p class="ms-cat-summary">{{ card.summary }}</p>
            <div class="ms-cat-tags">
              <span v-for="t in card.tags" :key="t" class="ms-tag">{{ t }}</span>
            </div>
            <div class="ms-cat-cta">
              <span>{{ card.cta }}</span>
              <span aria-hidden="true">&rarr;</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- 4-Step Practical Cutover Flow -->
    <section class="ms-section ms-section-alt">
      <div class="ms-container">
        <div class="ms-section-head">
          <div>
            <span class="ms-section-kicker">PRACTICAL CUTOVER WORKFLOW</span>
            <h2 class="ms-section-title">From Capacity Estimate to Verified Production Gate</h2>
          </div>
          <p class="ms-section-sub">
            Apply the four stages sequentially on any GPT-5.6, GPT-6, GPT-6.1, or GPT-6.2 workload to keep prefix hit rates,
            TTFT, and PTU reservations predictable.
          </p>
        </div>

        <div class="ms-phase-grid">
          <a
            v-for="p in workflowSteps"
            :key="p.step"
            :href="withBase(p.href)"
            class="ms-phase-card"
          >
            <div class="ms-phase-top">
              <span class="ms-phase-num">STEP {{ p.step }}</span>
              <span class="ms-phase-when">{{ p.when }}</span>
            </div>
            <h3 class="ms-phase-title">{{ p.title }}</h3>
            <p class="ms-phase-desc">{{ p.desc }}</p>
          </a>
        </div>
      </div>
    </section>

    <!-- Evidence Discipline & Companion Hub -->
    <section class="ms-section">
      <div class="ms-container">
        <div class="ms-section-head">
          <div>
            <span class="ms-section-kicker">EVIDENCE DISCIPLINE &amp; VERIFICATION</span>
            <h2 class="ms-section-title">Transparent Separation of Specs, Models &amp; Subscription Checks</h2>
          </div>
          <p class="ms-section-sub">
            Official service limits and SKU parameters evolve across model waves. Every platform claim links directly to
            Microsoft Learn so teams can verify current pricing and regional availability in their own subscription.
          </p>
        </div>

        <div class="ms-signal-grid">
          <div v-for="s in signals" :key="s.title" class="ms-signal-card">
            <code class="ms-signal-code">{{ s.code }}</code>
            <h3 class="ms-signal-title">{{ s.title }}</h3>
            <p class="ms-signal-body">{{ s.body }}</p>
          </div>
        </div>

        <div class="ms-operating-banner">
          <div>
            <strong>Need Full-Stack Multi-Region BCP, Sandboxed Agents &amp; AI Data Plane Blueprints?</strong>
            <p>
              This repository focuses deeply on LLM inference economics, prompt caching, PTU sizing, FinOps chargeback, and ADRs.
              For broader 5-layer Microsoft Foundry reference architectures, see the companion open-source hub.
            </p>
          </div>
          <a
            class="ms-btn ms-btn-secondary"
            href="https://jluocsa.github.io/enterprise-ai-frontier-studio/"
            target="_blank"
            rel="noopener"
          >
            Enterprise AI Frontier Studio &nearr;
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

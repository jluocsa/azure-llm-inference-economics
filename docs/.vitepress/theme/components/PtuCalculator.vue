<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

interface ModelSpec {
  id: string
  label: string
  regime: 'pre6' | 'gpt6'
  inputTpmPerPtu: number
  minGlobalDz: number
  incGlobalDz: number
  minRegional: number
  incRegional: number
  outputWeight: number
  readWeight: number
  writeWeight30m: number
  writeWeight12h: number
  latencyTarget: string
  ptuBreakpoints: boolean
}

const MODELS: ModelSpec[] = [
  {
    id: 'gpt-5.6-terra',
    label: 'gpt-5.6-terra (2026-07-09)',
    regime: 'pre6',
    inputTpmPerPtu: 3000,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 15,
    incRegional: 5,
    outputWeight: 6,
    readWeight: 0,
    writeWeight30m: 0,
    writeWeight12h: 0,
    latencyTarget: '99% > 70 TPS',
    ptuBreakpoints: false,
  },
  {
    id: 'gpt-5.6-sol',
    label: 'gpt-5.6-sol (2026-07-09)',
    regime: 'pre6',
    inputTpmPerPtu: 1200,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 15,
    incRegional: 5,
    outputWeight: 6,
    readWeight: 0,
    writeWeight30m: 0,
    writeWeight12h: 0,
    latencyTarget: '99% > 80 TPS',
    ptuBreakpoints: false,
  },
  {
    id: 'gpt-5.6-luna',
    label: 'gpt-5.6-luna (2026-07-09)',
    regime: 'pre6',
    inputTpmPerPtu: 30000,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 15,
    incRegional: 5,
    outputWeight: 6,
    readWeight: 0,
    writeWeight30m: 0,
    writeWeight12h: 0,
    latencyTarget: '99% > 100 TPS',
    ptuBreakpoints: false,
  },
  {
    id: 'gpt-6-astra',
    label: 'gpt-6-astra (2026-09-03)',
    regime: 'gpt6',
    inputTpmPerPtu: 600,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 25,
    incRegional: 25,
    outputWeight: 5.0,
    readWeight: 0.1,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 40 TPS',
    ptuBreakpoints: true,
  },
  {
    id: 'gpt-6-sol',
    label: 'gpt-6-sol (2026-09-22)',
    regime: 'gpt6',
    inputTpmPerPtu: 3000,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 15,
    incRegional: 5,
    outputWeight: 5.0,
    readWeight: 0.1,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 80 TPS',
    ptuBreakpoints: true,
  },
  {
    id: 'gpt-6-luna',
    label: 'gpt-6-luna (2026-09-22)',
    regime: 'gpt6',
    inputTpmPerPtu: 59400,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 15,
    incRegional: 5,
    outputWeight: 5.0,
    readWeight: 0.1,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 100 TPS',
    ptuBreakpoints: true,
  },
  {
    id: 'gpt-6.1-sol',
    label: 'gpt-6.1-sol (2026-09-29)',
    regime: 'gpt6',
    inputTpmPerPtu: 3000,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 25,
    incRegional: 25,
    outputWeight: 5.0,
    readWeight: 0.05,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 50 TPS',
    ptuBreakpoints: true,
  },
  {
    id: 'gpt-6.2-sol',
    label: 'gpt-6.2-sol (2026-11-17)',
    regime: 'gpt6',
    inputTpmPerPtu: 2950,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 25,
    incRegional: 25,
    outputWeight: 5.0,
    readWeight: 0.05,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 50 TPS',
    ptuBreakpoints: true,
  },
  {
    id: 'gpt-6.2-astra',
    label: 'gpt-6.2-astra (2026-11-17)',
    regime: 'gpt6',
    inputTpmPerPtu: 750,
    minGlobalDz: 15,
    incGlobalDz: 5,
    minRegional: 25,
    incRegional: 25,
    outputWeight: 5.0,
    readWeight: 0.05,
    writeWeight30m: 1.25,
    writeWeight12h: 2.5,
    latencyTarget: '99% > 40 TPS',
    ptuBreakpoints: true,
  },
]

const selectedId = ref('gpt-5.6-terra')
const deployScope = ref<'global-dz' | 'regional'>('global-dz')
const cacheTtl = ref<'30m' | '12h'>('30m')
const peakRpm = ref<number | string>(100)
const avgInput = ref<number | string>(10000)
const avgOutput = ref<number | string>(500)
const cacheHitPct = ref<number | string>(80)
const rwRatio = ref<number | string>(10)
const showSeasonal = ref(true)
const surgeMultiplier = ref<number | string>(4)
const surgeMonths = ref<number | string>(2)
const activePreset = ref('doc-review')
const copiedSizing = ref(false)
const copiedLink = ref(false)

interface Preset {
  id: string
  label: string
  model: string
  scope: 'global-dz' | 'regional'
  ttl: '30m' | '12h'
  rpm: number
  input: number
  output: number
  hitPct: number
  rw: number
  surgeMult: number
  surgeMo: number
}

const PRESETS: Preset[] = [
  {
    id: 'doc-review',
    label: 'Document Review Agent (5.6 Terra)',
    model: 'gpt-5.6-terra',
    scope: 'global-dz',
    ttl: '30m',
    rpm: 100,
    input: 10000,
    output: 500,
    hitPct: 80,
    rw: 12,
    surgeMult: 4,
    surgeMo: 2,
  },
  {
    id: 'gpt62-sol',
    label: 'GPT-6.2 Sol Frontier Agent (New)',
    model: 'gpt-6.2-sol',
    scope: 'global-dz',
    ttl: '30m',
    rpm: 120,
    input: 12000,
    output: 500,
    hitPct: 82,
    rw: 15,
    surgeMult: 4,
    surgeMo: 2,
  },
  {
    id: 'gpt62-astra',
    label: 'GPT-6.2 Astra Deep Reasoning (12h TTL)',
    model: 'gpt-6.2-astra',
    scope: 'global-dz',
    ttl: '12h',
    rpm: 30,
    input: 18000,
    output: 900,
    hitPct: 80,
    rw: 25,
    surgeMult: 3,
    surgeMo: 2,
  },
  {
    id: 'filing-cliff',
    label: 'Regulated Filing Cliff (6.0 Sol)',
    model: 'gpt-6-sol',
    scope: 'global-dz',
    ttl: '30m',
    rpm: 60,
    input: 10000,
    output: 500,
    hitPct: 80,
    rw: 10,
    surgeMult: 4,
    surgeMo: 2,
  },
  {
    id: 'router',
    label: 'High-RPM Guardrail Router (5.6 Luna)',
    model: 'gpt-5.6-luna',
    scope: 'global-dz',
    ttl: '30m',
    rpm: 240,
    input: 2400,
    output: 120,
    hitPct: 85,
    rw: 25,
    surgeMult: 2.5,
    surgeMo: 2,
  },
]

function applyPreset(p: Preset) {
  activePreset.value = p.id
  selectedId.value = p.model
  deployScope.value = p.scope
  cacheTtl.value = p.ttl
  peakRpm.value = p.rpm
  avgInput.value = p.input
  avgOutput.value = p.output
  cacheHitPct.value = p.hitPct
  rwRatio.value = p.rw
  surgeMultiplier.value = p.surgeMult
  surgeMonths.value = p.surgeMo
}

const spec = computed(() => MODELS.find(m => m.id === selectedId.value))

const validatedInputs = computed(() => {
  const errors: Record<string, string> = {}
  const model = spec.value
  if (!model) {
    errors.selectedId = 'Target Foundry Model: select a supported model before estimating PTU capacity.'
    return { errors, values: null }
  }
  if (deployScope.value !== 'global-dz' && deployScope.value !== 'regional') {
    errors.deployScope = 'Deployment Scope: choose Global / Data Zone or Regional.'
    return { errors, values: null }
  }
  if (model.regime === 'gpt6' && cacheTtl.value !== '30m' && cacheTtl.value !== '12h') {
    errors.cacheTtl = 'Cache Write TTL: choose 30m (1.25x) or 12h (2.50x).'
    return { errors, values: null }
  }
  function check(key: string, label: string, value: number | string, min: number, max = Infinity) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      errors[key] = `${label}: enter a finite number ${max === Infinity ? `at least ${min}` : `from ${min} to ${max}`}.`
      return null
    }
    return value
  }
  const rpm = check('peakRpm', 'Steady Peak RPM', peakRpm.value, 1)
  const input = check('avgInput', 'Avg Input Tokens / Call (short-context estimator)', avgInput.value, 100, 272000)
  const output = check('avgOutput', 'Avg Output Tokens / Call', avgOutput.value, 10)
  const hitPct = check('cacheHitPct', 'Cached Input Share (%)', cacheHitPct.value, 0, 98)
  const rw = model.regime === 'gpt6'
    ? check('rwRatio', 'Steady-State Read/Write Ratio', rwRatio.value, 1, 100)
    : 1
  const mult = showSeasonal.value
    ? check('surgeMultiplier', 'Seasonal Cliff Surge', surgeMultiplier.value, 1, 10)
    : 1
  const months = showSeasonal.value
    ? check('surgeMonths', 'Peak Surge Window (Months / Yr)', surgeMonths.value, 1, 6)
    : 1
  if (rpm === null || input === null || output === null || hitPct === null ||
      rw === null || mult === null || months === null) {
    return { errors, values: null }
  }
  if (input < 1024 && hitPct > 0) {
    errors.cacheHitPct = 'Cached Input Share: use 0% below 1,024 modeled input tokens; prompt caching requires at least 1,024 tokens with an identical prefix.'
    errors.avgInput = 'Avg Input Tokens: model at least 1,024 tokens before assuming positive cache savings. Size mixed-length traffic as separate eligible and ineligible cohorts.'
    return { errors, values: null }
  }
  const maxWriteWeight = model.regime === 'gpt6' && cacheTtl.value === '12h' ? 2.5 : 1.25
  const arithmeticBudget = rpm * (input * maxWriteWeight + output * 6) * mult * 12
  if (!Number.isFinite(arithmeticBudget) || arithmeticBudget > Number.MAX_SAFE_INTEGER) {
    errors.peakRpm = 'Traffic and token volumes exceed safe integer precision for workload and annual surge arithmetic; reduce RPM, output tokens, or surge.'
    errors.avgOutput = errors.peakRpm
    return { errors, values: null }
  }
  return {
    errors,
    values: {
      rpm,
      input,
      output,
      hitPct,
      rw,
      mult,
      months,
      scope: deployScope.value,
      ttl: cacheTtl.value,
    },
  }
})
const inputErrors = computed(() => validatedInputs.value.errors)

function roundToDeployable(raw: number, minPtu: number, inc: number): number {
  if (raw <= minPtu) return minPtu
  return Math.ceil(raw / inc) * inc
}

const calc = computed(() => {
  const values = validatedInputs.value.values
  const m = spec.value
  if (!values || !m) return null
  const inputTpm = values.rpm * values.input
  const outputTpm = values.rpm * values.output
  const rawHitRate = values.hitPct / 100
  const k = values.rw
  const maxSteadyHitRate = m.regime === 'gpt6' ? k / (k + 1) : 1
  const effectiveHitRate = Math.min(rawHitRate, maxSteadyHitRate)
  const isCapped = m.regime === 'gpt6' && rawHitRate > maxSteadyHitRate + 1e-6

  const minPtu = values.scope === 'regional' ? m.minRegional : m.minGlobalDz
  const incPtu = values.scope === 'regional' ? m.incRegional : m.incGlobalDz
  const writeWeight = m.regime === 'gpt6'
    ? (values.ttl === '12h' ? m.writeWeight12h : m.writeWeight30m)
    : 0

  let normCached = 0
  let normUncached = 0
  if (m.regime === 'pre6') {
    normCached = inputTpm * (1 - effectiveHitRate) + m.outputWeight * outputTpm
    normUncached = inputTpm + m.outputWeight * outputTpm
  } else {
    const cachedTok = inputTpm * effectiveHitRate
    const writeTok = cachedTok / k
    const ordinaryInput = Math.max(0, inputTpm - cachedTok - writeTok)
    normCached =
      ordinaryInput * 1.0 +
      cachedTok * m.readWeight +
      writeTok * writeWeight +
      outputTpm * m.outputWeight
    normUncached = inputTpm * 1.0 + outputTpm * m.outputWeight
  }

  const rawCached = normCached / m.inputTpmPerPtu
  const rawUncached = normUncached / m.inputTpmPerPtu
  const depCached = roundToDeployable(rawCached, minPtu, incPtu)
  const depUncached = roundToDeployable(rawUncached, minPtu, incPtu)
  const isNetWritePenalty = depCached > depUncached
  const spike = depCached > 0 ? depUncached / depCached : 1
  const penaltyRatio = depUncached > 0 ? depCached / depUncached : 1
  const savedPtu = Math.max(0, depUncached - depCached)
  const addedPtu = Math.max(0, depCached - depUncached)
  const maxBarPtu = Math.max(depCached, depUncached, 1)
  const cachedBarPct = Math.min(100, Math.max(8, Math.round((depCached / maxBarPtu) * 100)))
  const uncachedBarPct = Math.min(100, Math.max(8, Math.round((depUncached / maxBarPtu) * 100)))
  const shards = Math.max(1, Math.ceil(values.rpm / 12))

  // Write/Read Break-Even C(k) = (w_write + k * w_read) / (k + 1) for GPT-6+
  const effectivePrefixWeight = m.regime === 'gpt6' ? (writeWeight + k * m.readWeight) / (k + 1) : 0
  const prefixNetDeltaPct = m.regime === 'gpt6' ? Math.round((1 - effectivePrefixWeight) * 1000) / 10 : 100
  const minBreakEvenReads = m.regime === 'gpt6' ? Math.ceil((writeWeight - 1) / (1 - m.readWeight)) : 1
  const isBreakEvenPositive = m.regime === 'pre6' || effectivePrefixWeight <= 1.0

  // Seasonal surge / filing-cliff hybrid PTU-Months comparison (55% conservative sustained burst duty cycle)
  const mult = values.mult
  const mo = values.months
  const peakAllYearPtu = roundToDeployable(rawCached * mult, minPtu, incPtu)
  const annualAllPeakPtuMonths = peakAllYearPtu * 12
  const hybridEquivPtuMonths = Math.round(depCached * 12 + (peakAllYearPtu - depCached) * mo * 0.55)
  const seasonalSavingsPct =
    annualAllPeakPtuMonths > 0
      ? Math.max(0, Math.round(((annualAllPeakPtuMonths - hybridEquivPtuMonths) / annualAllPeakPtuMonths) * 100))
      : 0

  return {
    effectiveHitPct: Math.round(effectiveHitRate * 1000) / 10,
    isCapped,
    minPtu,
    incPtu,
    writeWeight,
    normCached: Math.round(normCached),
    normUncached: Math.round(normUncached),
    rawCached: rawCached.toFixed(1),
    rawUncached: rawUncached.toFixed(1),
    depCached,
    depUncached,
    isNetWritePenalty,
    savedPtu,
    addedPtu,
    cachedBarPct,
    uncachedBarPct,
    spike: spike.toFixed(2),
    penaltyRatio: penaltyRatio.toFixed(2),
    shards,
    effectivePrefixWeight: effectivePrefixWeight.toFixed(3),
    prefixNetDeltaPct,
    minBreakEvenReads,
    isBreakEvenPositive,
    peakAllYearPtu,
    annualAllPeakPtuMonths,
    hybridEquivPtuMonths,
    seasonalSavingsPct,
  }
})

async function copyEstimate() {
  const estimate = calc.value
  const values = validatedInputs.value.values
  const m = spec.value
  if (!estimate || !values || !m) return
  const scopeLabel = values.scope === 'regional' ? 'Regional Provisioned' : 'Global / Data Zone Provisioned'
  const lines = [
    `### PTU, Cache-Shard & Inference Economics Estimate (${m.label})`,
    `- **Deployment Scope:** ${scopeLabel} (min ${estimate.minPtu} PTUs, ${estimate.incPtu}-PTU increment · ${m.latencyTarget})`,
    `- **Traffic Profile:** ${values.rpm} Peak RPM · ${values.input.toLocaleString()} Input Tok · ${values.output.toLocaleString()} Output Tok`,
    `- **Tuned PTU Allocation (${estimate.effectiveHitPct}% Cache Hit):** **${estimate.depCached} PTUs** (${estimate.normCached.toLocaleString()} Norm TPM)`,
    estimate.isNetWritePenalty
      ? `- **Un-Tuned 0%-Hit Baseline:** ${estimate.depUncached} PTUs (caching adds +${estimate.addedPtu} PTUs / ${estimate.penaltyRatio}× write penalty — increase reuse or use 30m TTL)`
      : `- **Un-Tuned 0%-Hit Exposure:** ${estimate.depUncached} PTUs (${estimate.spike}× spike · saves ${estimate.savedPtu} PTUs)`,
    `- **Defensive Key Shards (>15 RPM Guideline):** \`${estimate.shards}\` shard(s) (\`shard-0..${estimate.shards - 1}\`)`,
  ]
  if (m.regime === 'gpt6') {
    lines.push(
      `- **Write/Read Break-Even (${values.ttl} TTL · ${estimate.writeWeight}× write / ${m.readWeight}× read @ ${values.rw}:1):** \`C(k) = ${estimate.effectivePrefixWeight}×\` (${estimate.prefixNetDeltaPct >= 0 ? `−${estimate.prefixNetDeltaPct}% net prefix reduction` : `+${Math.abs(estimate.prefixNetDeltaPct)}% write penalty`} · break-even at \`k >= ${estimate.minBreakEvenReads}\` read(s))`,
    )
  }
  lines.push(
    `- **Seasonal Spillover Model (${values.mult}× surge for ${values.months} mo/yr, 55% burst duty-cycle factor):** Base ${estimate.depCached} PTUs + APIM PAYG overflow vs. ${estimate.peakAllYearPtu} PTUs year-round (~${estimate.seasonalSavingsPct}% modeled annual capacity TCO saved)`,
  )
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copiedSizing.value = true
    setTimeout(() => {
      copiedSizing.value = false
    }, 2200)
  } catch {}
}

function buildShareUrl(): string {
  if (typeof window === 'undefined' || !window.location) return ''
  const values = validatedInputs.value.values
  const m = spec.value
  if (!values || !m) return ''
  const params = new URLSearchParams()
  params.set('model', m.id)
  if (values.scope !== 'global-dz') params.set('scope', values.scope)
  params.set('rpm', String(values.rpm))
  params.set('in', String(values.input))
  params.set('out', String(values.output))
  params.set('hit', String(values.hitPct))
  if (m.regime === 'gpt6') {
    params.set('ttl', values.ttl)
    params.set('rw', String(values.rw))
  }
  if (showSeasonal.value) {
    params.set('surge', String(values.mult))
    params.set('months', String(values.months))
  }
  const hash = window.location.hash || ''
  return `${window.location.origin}${window.location.pathname}?${params.toString()}${hash}`
}

async function copyShareLink() {
  if (!calc.value) return
  const url = buildShareUrl()
  if (!url) return
  try {
    window.history?.replaceState?.(null, '', url)
  } catch {}
  try {
    await navigator.clipboard.writeText(url)
    copiedLink.value = true
    setTimeout(() => {
      copiedLink.value = false
    }, 2200)
  } catch {}
}

onMounted(() => {
  if (typeof window === 'undefined' || !window.location?.search) return
  const params = new URLSearchParams(window.location.search)
  let hydrated = false
  const model = params.get('model')
  if (model && MODELS.some(m => m.id === model)) {
    selectedId.value = model
    hydrated = true
  }
  const scope = params.get('scope')
  if (scope === 'global-dz' || scope === 'regional') {
    deployScope.value = scope
    hydrated = true
  }
  const ttl = params.get('ttl')
  if (ttl === '30m' || ttl === '12h') {
    cacheTtl.value = ttl
    hydrated = true
  }
  const parseNum = (key: string, min: number, max: number): number | null => {
    const raw = params.get(key)
    if (raw === null || raw.trim() === '') return null
    const val = Number(raw)
    return Number.isFinite(val) && val >= min && val <= max ? val : null
  }
  const rpm = parseNum('rpm', 1, 100000)
  if (rpm !== null) { peakRpm.value = rpm; hydrated = true }
  const inputTok = parseNum('in', 100, 272000)
  if (inputTok !== null) { avgInput.value = inputTok; hydrated = true }
  const outputTok = parseNum('out', 10, 100000)
  if (outputTok !== null) { avgOutput.value = outputTok; hydrated = true }
  const hit = parseNum('hit', 0, 98)
  if (hit !== null) { cacheHitPct.value = hit; hydrated = true }
  const rw = parseNum('rw', 1, 100)
  if (rw !== null) { rwRatio.value = rw; hydrated = true }
  const surge = parseNum('surge', 1, 10)
  if (surge !== null) { surgeMultiplier.value = surge; hydrated = true }
  const months = parseNum('months', 1, 6)
  if (months !== null) { surgeMonths.value = months; hydrated = true }
  if (hydrated) activePreset.value = 'custom'
})
</script>

<template>
  <div class="ptu-calc">
    <div class="ptu-header">
      <div>
        <span class="ptu-kicker">INTERACTIVE ECONOMICS SIMULATOR &middot; GPT-5.6 / 6 / 6.1 / 6.2</span>
        <strong class="ptu-title">Two-Regime PTU, Cache Break-Even &amp; Seasonal Spillover Simulator</strong>
      </div>
      <div class="ptu-header-right">
        <span class="ev-badge ev-m">[M] Learn Verified 2026-12-05</span>
        <button type="button" class="ptu-share-btn no-print" :disabled="!calc" @click="copyShareLink">
          {{ copiedLink ? '✓ Copied Link' : 'Share Scenario URL' }}
        </button>
        <button type="button" class="ptu-copy-btn no-print" :disabled="!calc" @click="copyEstimate">
          {{ copiedSizing ? '✓ Copied Estimate' : 'Copy Markdown Estimate' }}
        </button>
      </div>
    </div>

    <div class="ptu-presets no-print" role="group" aria-label="Workload scenario presets">
      <span class="ptu-preset-lbl">Presets:</span>
      <button
        v-for="p in PRESETS"
        :key="p.id"
        type="button"
        :class="['ptu-preset-chip', { 'is-active': activePreset === p.id }]"
        @click="applyPreset(p)"
      >
        {{ p.label }}
      </button>
    </div>

    <div class="ptu-inputs" @input="activePreset = 'custom'">
      <label>
        <span>Target Foundry Model</span>
        <select v-model="selectedId" :aria-invalid="Boolean(inputErrors.selectedId)" :aria-describedby="inputErrors.selectedId ? 'ptu-input-errors' : undefined">
          <option v-for="m in MODELS" :key="m.id" :value="m.id">{{ m.label }}</option>
        </select>
      </label>
      <label>
        <span>Deployment Scope</span>
        <select v-model="deployScope" :aria-invalid="Boolean(inputErrors.deployScope)" :aria-describedby="inputErrors.deployScope ? 'ptu-input-errors' : undefined">
          <option value="global-dz">Global / Data Zone Provisioned</option>
          <option value="regional">Regional Provisioned</option>
        </select>
      </label>
      <label>
        <span>Steady Peak RPM (per family)</span>
        <input v-model.number="peakRpm" type="number" min="1" step="10" :aria-invalid="Boolean(inputErrors.peakRpm)" :aria-describedby="inputErrors.peakRpm ? 'ptu-input-errors' : undefined" />
      </label>
      <label>
        <span>Avg Input Tokens / Call (&le;272K)</span>
        <input v-model.number="avgInput" type="number" min="100" max="272000" step="500" :aria-invalid="Boolean(inputErrors.avgInput)" :aria-describedby="inputErrors.avgInput ? 'ptu-input-errors' : undefined" />
      </label>
      <label>
        <span>Avg Output Tokens / Call</span>
        <input v-model.number="avgOutput" type="number" min="10" step="50" :aria-invalid="Boolean(inputErrors.avgOutput)" :aria-describedby="inputErrors.avgOutput ? 'ptu-input-errors' : undefined" />
      </label>
      <label>
        <span>Cached Input Share (%)</span>
        <input v-model.number="cacheHitPct" type="number" min="0" max="98" step="5" :aria-invalid="Boolean(inputErrors.cacheHitPct)" :aria-describedby="inputErrors.cacheHitPct ? 'ptu-input-errors' : undefined" />
      </label>
      <label v-if="spec?.regime === 'gpt6'">
        <span>Cache Write TTL (GPT-6+)</span>
        <select v-model="cacheTtl" :aria-invalid="Boolean(inputErrors.cacheTtl)" :aria-describedby="inputErrors.cacheTtl ? 'ptu-input-errors' : undefined">
          <option value="30m">30m TTL (1.25&times; write weight)</option>
          <option value="12h">12h TTL (2.50&times; write weight)</option>
        </select>
      </label>
      <label v-if="spec?.regime === 'gpt6'">
        <span>Steady-State Read/Write Ratio (k:1)</span>
        <input v-model.number="rwRatio" type="number" min="1" max="100" step="1" :aria-invalid="Boolean(inputErrors.rwRatio)" :aria-describedby="inputErrors.rwRatio ? 'ptu-input-errors' : undefined" />
      </label>
      <label v-if="showSeasonal">
        <span>Seasonal Cliff Surge (&times; Steady)</span>
        <input v-model.number="surgeMultiplier" type="number" min="1" max="10" step="0.5" :aria-invalid="Boolean(inputErrors.surgeMultiplier)" :aria-describedby="inputErrors.surgeMultiplier ? 'ptu-input-errors' : undefined" />
      </label>
      <label v-if="showSeasonal">
        <span>Peak Surge Window (Months / Yr)</span>
        <input v-model.number="surgeMonths" type="number" min="1" max="6" step="1" :aria-invalid="Boolean(inputErrors.surgeMonths)" :aria-describedby="inputErrors.surgeMonths ? 'ptu-input-errors' : undefined" />
      </label>
    </div>

    <div v-if="!calc" id="ptu-input-errors" class="ptu-input-errors" role="alert">
      <strong>Estimate unavailable. Correct the input values before calculating or exporting.</strong>
      <ul>
        <li v-for="(message, key) in inputErrors" :key="key">{{ message }}</li>
      </ul>
    </div>

    <div v-if="calc && spec" class="ptu-results">
      <div class="ptu-card" :class="calc.isNetWritePenalty ? 'warn' : 'highlight'">
        <span class="k">Tuned Baseline ({{ calc.effectiveHitPct }}% Hit<template v-if="calc.isCapped"> · R/W Capped</template>)</span>
        <div class="v">{{ calc.depCached }} PTUs</div>
        <span class="sub">{{ calc.rawCached }} raw &rarr; min {{ calc.minPtu }} / {{ calc.incPtu }}-PTU step ({{ calc.normCached.toLocaleString() }} Norm TPM)</span>
      </div>
      <div class="ptu-card" :class="calc.isNetWritePenalty ? 'highlight' : 'warn'">
        <span class="k">{{ calc.isNetWritePenalty ? 'Un-Tuned 0%-Hit Baseline' : 'Un-Tuned 0%-Hit Exposure' }}</span>
        <div class="v" v-if="calc.isNetWritePenalty">{{ calc.depUncached }} PTUs (lower)</div>
        <div class="v" v-else>{{ calc.depUncached }} PTUs ({{ calc.spike }}&times;)</div>
        <span class="sub" v-if="calc.isNetWritePenalty">Caching adds +{{ calc.addedPtu }} PTUs ({{ calc.penaltyRatio }}&times; write penalty · {{ calc.normUncached.toLocaleString() }} uncached Norm TPM)</span>
        <span class="sub" v-else>Saves {{ calc.savedPtu }} PTUs ({{ calc.normUncached.toLocaleString() }} Norm TPM)</span>
      </div>
      <div class="ptu-card">
        <span class="k">Defensive Key Shards (&gt;15 RPM)</span>
        <div class="v">{{ calc.shards }} shard(s)</div>
        <span class="sub"><code>shard-0..{{ calc.shards - 1 }}</code> (&lceil;RPM &divide; 12&rceil;)</span>
      </div>
      <div v-if="showSeasonal" class="ptu-card teal">
        <span class="k">Hybrid PTU + APIM Spillover (Modeled)</span>
        <div class="v">~{{ calc.seasonalSavingsPct }}% TCO</div>
        <span class="sub">{{ calc.depCached }} base PTUs + PAYG burst (55% duty cycle) vs. {{ calc.peakAllYearPtu }} PTUs all year</span>
      </div>
    </div>

    <div v-if="calc && spec && spec.regime === 'gpt6'" class="ptu-breakeven" :class="{ 'is-warn': !calc.isBreakEvenPositive }">
      <div class="ptu-be-left">
        <span class="ptu-be-tag">WRITE / READ BREAK-EVEN ({{ cacheTtl.toUpperCase() }} TTL)</span>
        <strong>
          Effective Prefix Weight: <code>C({{ rwRatio }}) = {{ calc.effectivePrefixWeight }}&times;</code>
          <span v-if="calc.prefixNetDeltaPct >= 0" class="ptu-be-ok">(&minus;{{ calc.prefixNetDeltaPct }}% net prefix cost)</span>
          <span v-else class="ptu-be-bad">(+{{ Math.abs(calc.prefixNetDeltaPct) }}% net write penalty — increase reuse or drop to 30m TTL)</span>
        </strong>
      </div>
      <div class="ptu-be-right">
        Break-even requires <strong>k &ge; {{ calc.minBreakEvenReads }} read{{ calc.minBreakEvenReads > 1 ? 's' : '' }}</strong> per write
        ({{ calc.writeWeight }}&times; write / {{ spec.readWeight }}&times; read)
      </div>
    </div>

    <div v-if="calc" class="ptu-bars">
      <div class="ptu-bar-row">
        <div class="ptu-bar-meta">
          <span><strong>Tuned Prefix Architecture</strong> ({{ calc.effectiveHitPct }}% cached share<template v-if="calc.isNetWritePenalty"> — +{{ calc.addedPtu }} PTU write penalty</template>)</span>
          <strong :class="calc.isNetWritePenalty ? 'ptu-bar-warn' : 'ptu-bar-ok'">{{ calc.depCached }} PTUs</strong>
        </div>
        <div class="ptu-bar-track">
          <div class="ptu-bar-fill" :class="calc.isNetWritePenalty ? 'fill-warn' : 'fill-ok'" :style="{ width: `${calc.cachedBarPct}%` }"></div>
        </div>
      </div>
      <div class="ptu-bar-row">
        <div class="ptu-bar-meta">
          <span v-if="calc.isNetWritePenalty"><strong>Un-Tuned Baseline</strong> (0% cache hits — cheaper until read/write reaches k &ge; {{ calc.minBreakEvenReads }})</span>
          <span v-else><strong>Un-Tuned Migration</strong> (0% cache hits — {{ calc.spike }}&times; capacity spike)</span>
          <strong :class="calc.isNetWritePenalty ? 'ptu-bar-ok' : 'ptu-bar-warn'">{{ calc.depUncached }} PTUs</strong>
        </div>
        <div class="ptu-bar-track">
          <div class="ptu-bar-fill" :class="calc.isNetWritePenalty ? 'fill-ok' : 'fill-warn'" :style="{ width: `${calc.uncachedBarPct}%` }"></div>
        </div>
      </div>
    </div>

    <p v-if="spec" class="ptu-note">
      <strong>SKU Breakpoint, Sharding &amp; Latency Profile ({{ spec.latencyTarget }}):</strong>
      <span v-if="spec.ptuBreakpoints">
        <code>{{ spec.id }}</code> supports <strong>explicit breakpoints on PTU-M</strong> ({{ spec.inputTpmPerPtu.toLocaleString() }} Norm TPM/PTU);
        cached reads weigh <code>{{ spec.readWeight }}x</code> and writes <code>{{ cacheTtl === '12h' ? spec.writeWeight12h : spec.writeWeight30m }}x</code> ({{ cacheTtl }} TTL).
      </span>
      <span v-else>
        <code>{{ spec.id }}</code> on <strong>PTU-M does NOT support explicit breakpoints</strong> (strip <code>prompt_cache_breakpoint</code> in APIM on the PTU leg; preserve Pos 1–6 ordering + sharded <code>prompt_cache_key</code>). Cached tokens deduct <strong>100%</strong> from PTU draw ({{ spec.inputTpmPerPtu.toLocaleString() }} Input TPM/PTU).
      </span>
      Seasonal spillover uses a conservative <code>0.55</code> burst duty-cycle factor across peak surge months (compare with the 10 hr/day business-day filing-cliff model in the Regulated Profile at ~71% savings).
    </p>

    <div class="ptu-star-bar no-print">
      <span>Runs 100% client-side in your browser — zero telemetry, no workload inputs or prompts leave your device. Found this sizing model useful?</span>
      <a
        class="ptu-star-link"
        href="https://github.com/jluocsa/azure-llm-inference-economics"
        target="_blank"
        rel="noopener"
      >
        ★ Star on GitHub &nearr;
      </a>
    </div>
  </div>
</template>

<style scoped>
.ptu-calc {
  margin: 20px 0;
  padding: 20px 22px;
  border: 1px solid var(--ms-border-subtle);
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  box-shadow: var(--ms-shadow-sm);
}
.ptu-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ms-border-subtle);
}
.ptu-kicker {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.075em;
  color: var(--vp-c-brand-1);
  margin-bottom: 2px;
}
.ptu-title {
  display: block;
  font-size: 0.98rem;
  color: var(--vp-c-text-1);
}
.ptu-header-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ptu-share-btn,
.ptu-copy-btn {
  padding: 4px 11px;
  border-radius: 5px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.ptu-share-btn:hover:not(:disabled),
.ptu-copy-btn:hover:not(:disabled) {
  background: var(--vp-c-brand-1);
  color: #fff;
}
.ptu-share-btn:disabled,
.ptu-copy-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ptu-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
}
.ptu-preset-lbl {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
  margin-right: 2px;
}
.ptu-preset-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;
}
.ptu-preset-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.ptu-preset-chip.is-active {
  background: #0078d4;
  border-color: #0078d4;
  color: #fff;
}
.ptu-inputs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
  gap: 12px 14px;
  margin-bottom: 16px;
}
.ptu-inputs label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.ptu-inputs input,
.ptu-inputs select {
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  font-size: 0.86rem;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.ptu-inputs input:focus,
.ptu-inputs select:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}
.ptu-input-errors {
  margin: 12px 0;
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px solid rgba(220, 38, 38, 0.45);
  background: rgba(220, 38, 38, 0.08);
  color: var(--vp-c-text-1);
  font-size: 0.82rem;
}
.ptu-input-errors ul {
  margin: 6px 0 0 18px;
}
.ptu-results {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.ptu-card {
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid #64748b;
  background: var(--vp-c-bg);
}
.ptu-card.highlight {
  border-top-color: var(--vp-c-brand-1);
}
.ptu-card.warn {
  border-top-color: #d83b01;
}
.ptu-card.teal {
  border-top-color: #0f766e;
}
.ptu-card .k {
  display: block;
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--vp-c-text-2);
}
.ptu-card .v {
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 4px 0 3px;
  color: var(--vp-c-text-1);
}
.ptu-card .sub {
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}
.ptu-breakeven {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 6px;
  border: 1px solid rgba(15, 118, 110, 0.35);
  background: rgba(15, 118, 110, 0.07);
  font-size: 0.82rem;
}
.ptu-breakeven.is-warn {
  border-color: rgba(217, 119, 6, 0.48);
  background: rgba(217, 119, 6, 0.1);
}
.ptu-be-tag {
  display: inline-block;
  margin-right: 8px;
  padding: 2px 7px;
  border-radius: 4px;
  background: rgba(0, 120, 212, 0.14);
  color: var(--vp-c-brand-1);
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.ptu-be-ok {
  color: #0f766e;
  margin-left: 6px;
}
:global(.dark) .ptu-be-ok {
  color: #5eead4;
}
.ptu-be-bad {
  color: #b45309;
  margin-left: 6px;
}
:global(.dark) .ptu-be-bad {
  color: #fbbf24;
}
.ptu-be-right {
  font-size: 0.78rem;
  color: var(--vp-c-text-2);
}
.ptu-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.ptu-bar-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--vp-c-text-2);
  margin-bottom: 5px;
}
.ptu-bar-ok {
  color: #0f766e;
}
:global(.dark) .ptu-bar-ok {
  color: #5eead4;
}
.ptu-bar-warn {
  color: #b45309;
}
:global(.dark) .ptu-bar-warn {
  color: #fbbf24;
}
.ptu-bar-track {
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
}
.ptu-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}
.ptu-bar-fill.fill-ok {
  background: linear-gradient(90deg, #0078d4 0%, #0f766e 100%);
}
.ptu-bar-fill.fill-warn {
  background: linear-gradient(90deg, #d97706 0%, #dc2626 100%);
}
.ptu-note {
  margin: 12px 0 0;
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}
.ptu-star-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 0.78rem;
  color: var(--vp-c-text-2);
}
.ptu-star-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(217, 119, 6, 0.45);
  background: rgba(217, 119, 6, 0.08);
  color: #b45309 !important;
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none !important;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.ptu-star-link:hover {
  background: rgba(217, 119, 6, 0.16);
  border-color: #d97706;
}
:global(.dark) .ptu-star-link {
  border-color: rgba(251, 191, 36, 0.42);
  background: rgba(251, 191, 36, 0.12);
  color: #fcd34d !important;
}
</style>

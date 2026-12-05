<script setup lang="ts">
import { withBase } from 'vitepress'

defineProps<{
  track: string
  status?: string
  provenance?: string
  governance?: string
  owners?: string
  verified?: string
  paperHref?: string
  paperLabel?: string
  printable?: boolean
}>()

function printPage() {
  if (typeof window !== 'undefined') window.print()
}
</script>

<template>
  <div class="pb-meta">
    <div class="pb-meta-grid">
      <div>
        <span class="pb-label">Track</span>
        <strong>{{ track }}</strong>
      </div>
      <div>
        <span class="pb-label">Provenance</span>
        <strong>{{ provenance || 'Practitioner Reference (Sanitized)' }}</strong>
      </div>
      <div>
        <span class="pb-label">Verification Gate</span>
        <strong>{{ governance || 'Sanitized · Microsoft Learn Grounded · MIT Kits' }}</strong>
      </div>
      <div>
        <span class="pb-label">Maintainers</span>
        <strong>{{ owners || 'Open-Source Contributors · PRs Welcome' }}</strong>
      </div>
      <div>
        <span class="pb-label">Last Verified</span>
        <strong>{{ verified || '2026-12-05' }} ({{ status || 'Active v1.0' }})</strong>
      </div>
      <div v-if="paperHref" class="pb-pdf no-print">
        <span class="pb-label">Consolidated Reader</span>
        <a :href="withBase(paperHref)">{{ paperLabel || 'Single-Page White Paper →' }}</a>
      </div>
      <div v-if="printable" class="pb-pdf no-print">
        <span class="pb-label">Offline / ARB Copy</span>
        <button type="button" class="pb-print-btn" @click="printPage">Print / Save as PDF</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pb-meta {
  margin: 16px 0 24px;
  padding: 14px 18px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  box-shadow: 0 1px 3px rgba(0, 29, 61, 0.04);
  font-size: 0.84rem;
}
.pb-meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px 18px;
}
.pb-label {
  display: block;
  margin-bottom: 2px;
  font-size: 0.69rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-2);
}
.pb-pdf a {
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}
.pb-pdf a:hover {
  text-decoration: underline;
}
.pb-print-btn {
  display: inline-flex;
  align-items: center;
  margin-top: 2px;
  padding: 4px 12px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.pb-print-btn:hover {
  background: var(--vp-c-brand-1);
  color: #fff;
}
</style>

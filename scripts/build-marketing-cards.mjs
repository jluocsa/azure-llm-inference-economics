#!/usr/bin/env node
/**
 * Deterministic Marketing Visual Asset Builder for Frontier LLM Inference Economics on Azure.
 *
 * Renders pixel-crisp 2x supersampled PNGs via headless Chromium/Edge CDP:
 *   1. docs/public/og-card.png                    (1200x630 OpenGraph / LinkedIn social card)
 *   2. docs/public/video/readme-video-card.png    (1920x1080 clickable README trailer preview card)
 */

import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OG_OUT = path.join(ROOT, 'docs', 'public', 'og-card.png')
const CARD_OUT = path.join(ROOT, 'docs', 'public', 'video', 'readme-video-card.png')

function findBrowser() {
  if (process.env.BROWSER_PATH && fs.existsSync(process.env.BROWSER_PATH)) {
    return process.env.BROWSER_PATH
  }
  const winCandidates = [
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
  ]
  for (const c of winCandidates) {
    if (fs.existsSync(c)) return c
  }
  throw new Error('Chrome/Edge not found. Set BROWSER_PATH.')
}

function buildOgCardHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px; height: 630px; overflow: hidden;
    font-family: "Segoe UI Variable Display", "Segoe UI", -apple-system, Inter, sans-serif;
    background: #061327; color: #f8fafc;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative; width: 1200px; height: 630px;
    padding: 38px 54px 34px;
    background:
      radial-gradient(680px 380px at 88% 12%, rgba(0, 183, 195, 0.22), transparent 68%),
      radial-gradient(620px 360px at 12% 8%, rgba(0, 120, 212, 0.28), transparent 68%),
      radial-gradient(500px 320px at 56% 92%, rgba(124, 58, 237, 0.16), transparent 68%),
      linear-gradient(180deg, #07162e 0%, #061124 62%, #050d1c 100%);
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .ribbon {
    position: absolute; top: 0; left: 0; right: 0; height: 6px;
    background: linear-gradient(90deg, #0078d4 0%, #00b7c3 52%, #8b5cf6 100%);
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(56, 189, 248, 0.065) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(56, 189, 248, 0.065) 1px, transparent 1px);
    background-size: 40px 40px; pointer-events: none;
  }
  .top-row { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 10px;
    padding: 7px 16px; border-radius: 999px;
    background: rgba(14, 165, 233, 0.12); border: 1px solid rgba(56, 189, 248, 0.35);
    font-size: 13px; font-weight: 700; letter-spacing: 0.09em; color: #7dd3fc; text-transform: uppercase;
  }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: #2dd4bf; box-shadow: 0 0 12px rgba(45, 212, 191, 0.9); }
  .edition-pill {
    padding: 7px 14px; border-radius: 999px;
    background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.28);
    font-size: 12px; font-weight: 700; letter-spacing: 0.07em; color: #cbd5e1; text-transform: uppercase;
  }
  .hero { position: relative; z-index: 2; margin-top: 6px; }
  h1 { font-size: 58px; font-weight: 800; line-height: 1.07; letter-spacing: -0.03em; color: #ffffff; }
  .accent {
    display: block;
    background: linear-gradient(92deg, #38bdf8 0%, #2dd4bf 55%, #a78bfa 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .lead { margin-top: 12px; font-size: 19px; line-height: 1.42; color: #cbd5e1; max-width: 1060px; }
  .lead strong { color: #f8fafc; font-weight: 700; }
  .kpi-strip { position: relative; z-index: 2; display: flex; align-items: center; gap: 12px; margin-top: 14px; }
  .kpi-chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 7px 13px; border-radius: 8px;
    background: rgba(15, 28, 49, 0.85); border: 1px solid rgba(56, 189, 248, 0.25);
    font-size: 13.5px; color: #cbd5e1; font-weight: 600;
  }
  .kpi-chip strong { color: #38bdf8; font-weight: 800; font-size: 14.5px; }
  .kpi-chip.teal strong { color: #2dd4bf; }
  .kpi-chip.amber strong { color: #fbbf24; }
  .kpi-chip.violet strong { color: #c4b5fd; }
  .cards { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 16px; }
  .card {
    background: rgba(11, 22, 40, 0.88); border: 1px solid rgba(148, 163, 184, 0.20);
    border-top: 3px solid #38bdf8; border-radius: 11px;
    padding: 15px 15px 14px; display: flex; flex-direction: column; justify-content: space-between; min-height: 144px;
  }
  .card.c2 { border-top-color: #2dd4bf; }
  .card.c3 { border-top-color: #fbbf24; }
  .card.c4 { border-top-color: #a78bfa; }
  .ck { font-size: 10.5px; font-weight: 750; letter-spacing: 0.08em; text-transform: uppercase; color: #38bdf8; margin-bottom: 6px; }
  .c2 .ck { color: #2dd4bf; }
  .c3 .ck { color: #fbbf24; }
  .c4 .ck { color: #c4b5fd; }
  .ct { font-size: 16px; font-weight: 750; color: #f8fafc; line-height: 1.24; }
  .cd { font-size: 12.5px; color: #94a3b8; line-height: 1.4; margin-top: 8px; }
  .foot {
    position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center;
    padding-top: 12px; border-top: 1px solid rgba(148, 163, 184, 0.20);
    font-size: 13.5px; color: #94a3b8; font-weight: 600;
  }
  .foot code { font-family: "Cascadia Code", Consolas, monospace; color: #38bdf8; font-weight: 700; }
</style>
</head>
<body>
  <div class="canvas">
    <div class="ribbon"></div>
    <div class="grid"></div>
    <div class="top-row">
      <div class="eyebrow"><span class="dot"></span><span>MICROSOFT FOUNDRY &middot; OPEN-SOURCE INFERENCE ECONOMICS</span></div>
      <div class="edition-pill">LEARN VERIFIED 2026-12-05 &middot; GPT-5.6 TO GPT-6.2</div>
    </div>
    <div class="hero">
      <h1>
        Frontier LLM Inference Economics
        <span class="accent">on Azure</span>
      </h1>
      <p class="lead">
        Two-regime <strong>PTU sizing math</strong>, <strong>30m / 12h TTL break-even</strong>, regulated FinOps spillover,
        <strong>ADR templates</strong>, and executable <strong>MIT CI &amp; KQL gates</strong>.
      </p>
    </div>
    <div class="kpi-strip">
      <div class="kpi-chip"><strong>2.56&times;</strong> PTU Spike Avoided (100 RPM)</div>
      <div class="kpi-chip teal"><strong>71%</strong> Seasonal TCO Modeled</div>
      <div class="kpi-chip amber"><strong>k &ge; 1 / 2</strong> 30m vs 12h Break-Even</div>
      <div class="kpi-chip violet"><strong>9 Models</strong> GPT-5.6 / 6 / 6.1 / 6.2</div>
    </div>
    <div class="cards">
      <div class="card">
        <div>
          <div class="ck">01 &middot; LIVE SIMULATOR</div>
          <div class="ct">Two-Regime PTU &amp; TTL Calculator</div>
          <div class="cd">9 models incl. GPT-6.2 Sol &amp; Astra, Global/DZ vs Regional steps, zero telemetry.</div>
        </div>
      </div>
      <div class="card c2">
        <div>
          <div class="ck">02 &middot; 15 CHAPTERS</div>
          <div class="ct">Prompt Caching &amp; Prefix Taxonomy</div>
          <div class="cd">Pos 1–6 ordering, canonical tools[], &gt;15 RPM sharding &amp; APIM 429 spillover.</div>
        </div>
      </div>
      <div class="card c3">
        <div>
          <div class="ck">03 &middot; REGULATED FINOPS</div>
          <div class="ct">Ethical Walls &amp; Chargeback KQL</div>
          <div class="cd">Posture A zero-client KV, out-of-band cost centers, filing-cliff TCO &amp; C-WP1–4.</div>
        </div>
      </div>
      <div class="card c4">
        <div>
          <div class="ck">04 &middot; MIT KITS &amp; ADR</div>
          <div class="ct">pcr_lint.py, KQL &amp; ADR-001 Kit</div>
          <div class="cd">Zero-dependency Python AST CI gate, GitHub Action, KQL workbook &amp; C1–C15.</div>
        </div>
      </div>
    </div>
    <div class="foot">
      <div>MIT Code &amp; CC BY 4.0 Reference &middot; Zero Telemetry &middot; Microsoft Learn Grounded</div>
      <code>jluocsa.github.io/azure-llm-inference-economics</code>
    </div>
  </div>
</body>
</html>`
}

function buildReadmeCardHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    font-family: "Segoe UI Variable Display", "Segoe UI", -apple-system, Inter, sans-serif;
    background: #040a15; color: #f8fafc;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative; width: 1920px; height: 1080px;
    padding: 62px 88px 54px;
    background:
      radial-gradient(960px 540px at 86% 14%, rgba(0, 183, 195, 0.24), transparent 68%),
      radial-gradient(880px 520px at 14% 16%, rgba(0, 120, 212, 0.30), transparent 68%),
      radial-gradient(760px 440px at 54% 92%, rgba(124, 58, 237, 0.18), transparent 70%),
      linear-gradient(180deg, #06142a 0%, #050d1e 60%, #030812 100%);
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .ribbon { position: absolute; top: 0; left: 0; right: 0; height: 8px; background: linear-gradient(90deg, #0078d4 0%, #00b7c3 50%, #8b5cf6 100%); }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(56, 189, 248, 0.065) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(56, 189, 248, 0.065) 1px, transparent 1px);
    background-size: 48px 48px; pointer-events: none;
  }
  .top { position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center; }
  .pill {
    display: inline-flex; align-items: center; gap: 12px;
    padding: 12px 24px; border-radius: 999px;
    background: rgba(14, 165, 233, 0.16); border: 1.5px solid rgba(56, 189, 248, 0.44);
    font-size: 20px; font-weight: 800; letter-spacing: 0.09em; color: #7dd3fc; text-transform: uppercase;
  }
  .dot { width: 12px; height: 12px; border-radius: 50%; background: #2dd4bf; box-shadow: 0 0 14px #2dd4bf; }
  .badge {
    padding: 12px 24px; border-radius: 999px;
    background: rgba(15, 23, 42, 0.85); border: 1.5px solid rgba(45, 212, 191, 0.45);
    font-size: 20px; font-weight: 800; letter-spacing: 0.07em; color: #5eead4; text-transform: uppercase;
  }
  .center { position: relative; z-index: 2; display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 48px; align-items: center; }
  h1 { font-size: 84px; font-weight: 850; line-height: 1.04; letter-spacing: -0.032em; color: #ffffff; }
  .accent {
    display: block;
    background: linear-gradient(92deg, #38bdf8 0%, #2dd4bf 52%, #a78bfa 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .sub { margin-top: 22px; font-size: 28px; line-height: 1.4; color: #cbd5e1; }
  .sub strong { color: #ffffff; }
  .play-box {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px;
    padding: 44px 36px; border-radius: 26px;
    background: rgba(10, 22, 42, 0.88); border: 2px solid rgba(56, 189, 248, 0.45);
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55), 0 0 46px rgba(0, 183, 195, 0.24);
  }
  .play-circle {
    width: 118px; height: 118px; border-radius: 50%;
    background: linear-gradient(135deg, #0078d4 0%, #00b7c3 100%);
    display: grid; place-items: center;
    box-shadow: 0 0 40px rgba(56, 189, 248, 0.55);
  }
  .play-label { font-size: 28px; font-weight: 800; color: #ffffff; text-align: center; }
  .play-meta { font-size: 20px; color: #7dd3fc; font-weight: 600; text-align: center; }
  .metrics { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
  .mcard {
    padding: 24px 26px; border-radius: 18px;
    background: rgba(10, 22, 42, 0.90); border: 1px solid rgba(148, 163, 184, 0.24);
    border-top: 5px solid #38bdf8;
  }
  .mcard.c2 { border-top-color: #2dd4bf; }
  .mcard.c3 { border-top-color: #fbbf24; }
  .mcard.c4 { border-top-color: #a78bfa; }
  .mval { font-size: 52px; font-weight: 850; color: #38bdf8; letter-spacing: -0.03em; line-height: 1.05; }
  .c2 .mval { color: #2dd4bf; }
  .c3 .mval { color: #fbbf24; }
  .c4 .mval { color: #c4b5fd; }
  .mlbl { font-size: 21px; font-weight: 750; color: #f8fafc; margin-top: 8px; }
  .foot {
    position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center;
    padding-top: 12px; border-top: 1px solid rgba(148, 163, 184, 0.22);
    font-size: 22px; color: #94a3b8; font-weight: 600;
  }
  .foot code { font-family: "Cascadia Code", Consolas, monospace; color: #38bdf8; font-weight: 700; }
</style>
</head>
<body>
  <div class="canvas">
    <div class="ribbon"></div>
    <div class="grid"></div>
    <div class="top">
      <div class="pill"><span class="dot"></span><span>MICROSOFT FOUNDRY &middot; OPEN-SOURCE INFERENCE ECONOMICS</span></div>
      <div class="badge">OVERVIEW TRAILER &middot; 1:28 &middot; 1080P HD</div>
    </div>
    <div class="center">
      <div>
        <h1>
          Frontier LLM Inference
          <span class="accent">Economics on Azure</span>
        </h1>
        <p class="sub">
          <strong>GPT-5.6 / 6 / 6.1 / 6.2 PTU Math</strong> &middot; <strong>30m vs. 12h TTL Break-Even</strong> &middot;
          <strong>ADR-001 Kit</strong> &middot; <strong>MIT CI &amp; KQL Gates</strong>
        </p>
      </div>
      <div class="play-box">
        <div class="play-circle">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
            <path d="M8 5.14v14l11-7-11-7Z" fill="#ffffff" />
          </svg>
        </div>
        <div class="play-label">Watch 1:28 Overview Trailer</div>
        <div class="play-meta">Live Simulator Proof &middot; Sound &amp; Captions</div>
      </div>
    </div>
    <div class="metrics">
      <div class="mcard"><div class="mval">2.56&times;</div><div class="mlbl">PTU Spike Avoided (100 RPM)</div></div>
      <div class="mcard c2"><div class="mval">71%</div><div class="mlbl">Seasonal TCO Modeled</div></div>
      <div class="mcard c3"><div class="mval">9 Models</div><div class="mlbl">GPT-5.6 through GPT-6.2</div></div>
      <div class="mcard c4"><div class="mval">PCR + KQL</div><div class="mlbl">Zero-Dep MIT CI Gates</div></div>
    </div>
    <div class="foot">
      <div>MIT Code &amp; CC BY 4.0 Reference &middot; Zero Telemetry &middot; Microsoft Learn Verified 2026-12-05</div>
      <code>jluocsa.github.io/azure-llm-inference-economics</code>
    </div>
  </div>
</body>
</html>`
}

async function renderCard(browserBin, html, width, height, outPath, port) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'econ-cards-'))
  const proc = spawn(
    browserBin,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: 'ignore', windowsHide: true }
  )

  let wsUrl = null
  for (let i = 0; i < 80; i++) {
    try {
      const list = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${port}/json/list`, (res) => {
          let body = ''
          res.on('data', (c) => (body += c))
          res.on('end', () => {
            try { resolve(JSON.parse(body)) } catch (e) { reject(e) }
          })
        }).on('error', reject)
      })
      const target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
      if (target) { wsUrl = target.webSocketDebuggerUrl; break }
    } catch {}
    await new Promise((r) => setTimeout(r, 120))
  }
  if (!wsUrl) {
    proc.kill()
    throw new Error('Could not connect to Chrome CDP for card rendering')
  }

  const ws = new WebSocket(wsUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let msgId = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message || 'CDP error'))
      else resolve(msg.result)
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++msgId
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })

  try {
    await send('Page.enable')
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: false,
    })
    const { frameTree } = await send('Page.getFrameTree')
    await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html })
    await new Promise((r) => setTimeout(r, 300))
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width, height, scale: 1 },
    })
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'))
    console.log(`✅ Rendered ${path.relative(ROOT, outPath)} (${width}x${height} @2x)`)
  } finally {
    try { ws.close() } catch {}
    try { proc.kill() } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }) } catch {}
  }
}

async function main() {
  const browserBin = findBrowser()
  await renderCard(browserBin, buildOgCardHtml(), 1200, 630, OG_OUT, 9410)
  await renderCard(browserBin, buildReadmeCardHtml(), 1920, 1080, CARD_OUT, 9411)
}

main().catch((err) => {
  console.error('❌ Marketing card build failed:', err)
  process.exit(1)
})

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function findPython() {
  for (const bin of ['python3', 'python']) {
    try {
      execFileSync(bin, ['-c', 'import sys; assert sys.version_info >= (3, 9)'], {
        stdio: 'ignore',
        windowsHide: true,
      })
      return bin
    } catch {}
  }
  throw new Error('Python 3.9+ not found in PATH')
}

function extractKqlRegex(kqlText, weightLiteral) {
  const escaped = weightLiteral.replace('.', '\\.')
  const re = new RegExp(`model_name\\s+matches\\s+regex\\s+@"([^"]+)"\\s*,[^\\n]*${escaped}`)
  const match = kqlText.match(re)
  assert.ok(match, `Expected KQL matches regex clause for ${weightLiteral} cached read weight`)
  const pattern = match[1]
  const caseInsensitive = pattern.startsWith('(?i)')
  return new RegExp(caseInsensitive ? pattern.slice(4) : pattern, caseInsensitive ? 'i' : '')
}

test('KQL release gate and chargeback queries route dotted and hyphenated GPT-6.1/6.2 deployments to 0.05x weights', () => {
  const releaseGateKql = readFileSync(path.join(ROOT, 'docs', 'public', 'kits', 'ptu-cache-release-gate.kql'), 'utf8')
  const profileMd = readFileSync(
    path.join(ROOT, 'docs', 'playbooks', 'prompt-caching', 'profiles', 'regulated-multi-engagement.md'),
    'utf8',
  )
  const chargebackMatch = profileMd.match(/```kusto\r?\n([\s\S]*?)```/)
  assert.ok(chargebackMatch, 'Expected Chargeback KQL block in regulated-multi-engagement.md')
  const chargebackKql = chargebackMatch[1]

  for (const [label, kql] of [
    ['ptu-cache-release-gate.kql', releaseGateKql],
    ['regulated-multi-engagement.md chargeback KQL', chargebackKql],
  ]) {
    const rx6162 = extractKqlRegex(kql, '0.05')
    const rx60 = extractKqlRegex(kql, '0.10')

    const classify = (model) => {
      if (rx6162.test(model)) return '0.05'
      if (rx60.test(model)) return '0.10'
      return 'pre6'
    }

    for (const model of ['gpt-6.1-sol', 'gpt-6-1-sol-dz-ptu', 'gpt-6.2-sol', 'gpt-6-2-astra-prod', 'GPT-6.2-SOL']) {
      assert.equal(classify(model), '0.05', `${label}: ${model} must use 0.05x read weight`)
    }
    for (const model of ['gpt-6-sol', 'gpt-6-astra', 'gpt-6-luna', 'gpt-6-sol-prod']) {
      assert.equal(classify(model), '0.10', `${label}: ${model} must use 0.10x read weight`)
    }
    for (const model of ['gpt-5.6-terra', 'gpt-5-6-prod-std', 'gpt-5.4-mini']) {
      assert.equal(classify(model), 'pre6', `${label}: ${model} must fall through to pre-GPT-6 formula`)
    }

    assert.match(kql, /input_tok\s*>\s*272000/, `${label}: must branch on >272K long-context boundary`)
    assert.match(kql, /cache_ttl\s*==\s*"12h"\s*,\s*2\.50\s*,\s*1\.25/, `${label}: must support 12h (2.50x) vs 30m (1.25x) write weights`)
    assert.match(kql, /max_of\(input_tok\s*-\s*cached_tok\s*,\s*0\)\s*\+\s*6\.0\s*\*\s*output_tok/, `${label}: pre-GPT-6 formula must clamp non-negative input and weight output 6x`)
  }

  assert.match(releaseGateKql, /gen_ai\.latency\.ttft_ms/, 'Release gate must read gen_ai.latency.ttft_ms')
  assert.doesNotMatch(releaseGateKql, /percentile\(DurationMs/i, 'TTFT_p95_ms must not mislabel total DurationMs')
})

test('action.yml meets Marketplace constraints, resolves Python cross-OS, and executes cleanly end-to-end', () => {
  const actionYml = readFileSync(path.join(ROOT, 'action.yml'), 'utf8')
  const nameMatch = actionYml.match(/^name:\s*'([^']+)'/m)
  const descMatch = actionYml.match(/^description:\s*'([^']+)'/m)
  assert.ok(nameMatch && nameMatch[1].length > 0 && nameMatch[1].length <= 64, 'Action name should be concise for Marketplace')
  assert.ok(descMatch && descMatch[1].length > 0 && descMatch[1].length <= 125, `Action description must be <= 125 chars, got ${descMatch?.[1]?.length}`)
  assert.match(actionYml, /branding:\s*\r?\n\s+icon:\s*'shield'\r?\n\s+color:\s*'blue'/)
  assert.match(actionYml, /for candidate in python3 python;/, 'Action must fall back from python3 to python for Windows runners')
  assert.match(actionYml, /PYTHONUTF8:\s*'1'/, 'Action must set PYTHONUTF8=1 for cross-OS UTF-8 output')

  // Extract embedded Python runner script from action.yml and run it against real clean + failing fixtures
  const pyMatch = actionYml.match(/"\$PYTHON_BIN" - <<'PY'\r?\n([\s\S]*?)\r?\n\s*PY\s*$/)
  assert.ok(pyMatch, 'Expected embedded Python heredoc block in action.yml')
  const indent = pyMatch[1].match(/^(\s*)/)[1]
  const runnerScript = pyMatch[1]
    .split(/\r?\n/)
    .map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line))
    .join('\n')

  const pythonBin = findPython()
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'pcr-action-test-'))
  try {
    const cleanFile = path.join(tmpDir, 'clean.py')
    writeFileSync(
      cleanFile,
      'import json\ndef ok(client, tools):\n    s = json.dumps(tools, sort_keys=True)\n    r = client.responses.create(model="gpt-6.2-sol", prompt_cache_key="app:n:v1:s0", input=s)\n    return r.usage.input_tokens, r.usage.input_tokens_details.cached_tokens\n',
      'utf8',
    )
    const badFile = path.join(tmpDir, 'bad.py')
    writeFileSync(
      badFile,
      'client.responses.create(model="gpt-6-2-sol-prod", prompt_cache_key="app:n:v1:s0", prompt_cache_retention="24h")\n',
      'utf8',
    )

    const runAction = (targetFile, failOnFindings = 'true') => {
      const ghOut = path.join(tmpDir, `gh-out-${path.basename(targetFile)}.txt`)
      const ghSum = path.join(tmpDir, `gh-sum-${path.basename(targetFile)}.md`)
      writeFileSync(ghOut, '', 'utf8')
      writeFileSync(ghSum, '', 'utf8')
      const env = {
        ...process.env,
        PYTHONUTF8: '1',
        PYTHONIOENCODING: 'utf-8',
        LINTER_PATH: path.join(ROOT, 'docs', 'public', 'kits', 'pcr_lint.py'),
        INPUT_PATHS: `"${targetFile.replace(/\\/g, '/')}"`,
        INPUT_FAIL: failOnFindings,
        INPUT_ANNOTATE: 'true',
        RUNNER_TEMP: tmpDir,
        GITHUB_OUTPUT: ghOut,
        GITHUB_STEP_SUMMARY: ghSum,
      }
      let status = 0
      let stdout = ''
      try {
        stdout = execFileSync(pythonBin, ['-c', runnerScript], {
          env,
          encoding: 'utf8',
          windowsHide: true,
        })
      } catch (err) {
        status = err.status ?? 1
        stdout = String(err.stdout || '')
      }
      return {
        status,
        stdout,
        outputs: readFileSync(ghOut, 'utf8'),
        summary: readFileSync(ghSum, 'utf8'),
      }
    }

    const cleanRes = runAction(cleanFile, 'true')
    assert.equal(cleanRes.status, 0, cleanRes.stdout)
    assert.match(cleanRes.outputs, /findings-count=0/)
    assert.match(cleanRes.summary, /PASSED: `0`/)

    const badRes = runAction(badFile, 'true')
    assert.equal(badRes.status, 1, 'Expected failing exit code when PCR005 finding detected')
    assert.match(badRes.stdout, /::error file=.*title=PCR005::/)
    assert.match(badRes.outputs, /findings-count=1/)
    assert.match(badRes.summary, /\| `PCR005` \|/)

    const warnRes = runAction(badFile, 'false')
    assert.equal(warnRes.status, 0, 'Expected exit 0 when fail-on-findings=false')
    assert.match(warnRes.stdout, /::warning file=.*title=PCR005::/)
  } finally {
    rmSync(tmpDir, { recursive: true, force: true })
  }
})

test('site configuration and theme contain zero third-party ad or session trackers', () => {
  const checkedFiles = [
    path.join(ROOT, 'docs', '.vitepress', 'config.mts'),
    path.join(ROOT, 'docs', '.vitepress', 'theme', 'index.ts'),
    path.join(ROOT, 'docs', '.vitepress', 'theme', 'components', 'IntroVideoShowcase.vue'),
    path.join(ROOT, 'docs', '.vitepress', 'theme', 'components', 'PtuCalculator.vue'),
    path.join(ROOT, 'docs', '.vitepress', 'theme', 'components', 'EconomicsLanding.vue'),
  ]
  for (const file of checkedFiles) {
    const text = readFileSync(file, 'utf8')
    assert.doesNotMatch(text, /google-analytics|gtag\(|clarity\.ms|hotjar|mixpanel|segment\.com/i, `Unexpected tracker found in ${file}`)
  }
})

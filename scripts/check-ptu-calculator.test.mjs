import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { compileScript, parse } from '@vue/compiler-sfc'
import { build } from 'esbuild'
import { createRenderer, nextTick } from 'vue'

const require = createRequire(import.meta.url)
const componentUrl = new URL('../docs/.vitepress/theme/components/PtuCalculator.vue', import.meta.url)
const { descriptor, errors } = parse(await readFile(componentUrl, 'utf8'))
assert.deepEqual(errors, [])
const compiled = compileScript(descriptor, {
  id: 'econ-ptu-test',
  inlineTemplate: true,
  templateOptions: { compilerOptions: { hoistStatic: false } },
})
const bundle = await build({
  stdin: { contents: compiled.content, loader: 'ts', resolveDir: fileURLToPath(new URL('../', import.meta.url)) },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  plugins: [{
    name: 'econ-ptu-test-runtime',
    setup(builder) {
      builder.onResolve({ filter: /^vue$/ }, () => ({
        path: pathToFileURL(require.resolve('vue/dist/vue.runtime.esm-bundler.js')).href,
        external: true,
      }))
    },
  }],
})
const { default: PtuCalculator } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)

function mountCalculator() {
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const oldDocumentClass = Object.getOwnPropertyDescriptor(globalThis, 'Document')
  const oldShadowRootClass = Object.getOwnPropertyDescriptor(globalThis, 'ShadowRoot')
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const copied = []
  class TestDocument { activeElement = null }
  Object.defineProperty(globalThis, 'Document', { configurable: true, value: TestDocument })
  Object.defineProperty(globalThis, 'ShadowRoot', { configurable: true, value: class {} })
  Object.defineProperty(globalThis, 'document', { configurable: true, value: new TestDocument() })
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { clipboard: { async writeText(text) { copied.push(text) } } },
  })
  function descendants(node) {
    return node.children.flatMap(child => [child, ...descendants(child)])
  }
  function node(type, text = '') {
    return {
      type, tagName: type.toUpperCase(), text, props: {}, children: [], parent: null,
      addEventListener() {},
      getRootNode() { return globalThis.document },
      get options() { return this.children.filter(child => child.type === 'option') },
    }
  }
  const renderer = createRenderer({
    createElement: type => node(type),
    createText: text => node('text', text),
    createComment: text => node('comment', text),
    setText(el, text) { el.text = text },
    setElementText(el, text) { el.text = text },
    patchProp(el, key, _previous, value) {
      el.props[key] = value
      if (key === 'value') { el.value = value; el._value = value }
      if (key === 'type') el.type = value
    },
    insert(el, parent, anchor = null) {
      if (el.parent) el.parent.children.splice(el.parent.children.indexOf(el), 1)
      const index = anchor ? parent.children.indexOf(anchor) : parent.children.length
      parent.children.splice(index, 0, el)
      el.parent = parent
    },
    remove(el) {
      el.parent.children.splice(el.parent.children.indexOf(el), 1)
      el.parent = null
    },
    parentNode: el => el.parent,
    nextSibling: el => el.parent?.children[el.parent.children.indexOf(el) + 1] ?? null,
  })
  const root = node('root')
  const app = renderer.createApp(PtuCalculator)
  app.mount(root)
  const all = () => descendants(root)
  function field(label) {
    const wrapper = all().find(el => el.type === 'label' &&
      el.children.some(child => child.type === 'span' && child.text.startsWith(label)))
    assert.ok(wrapper, `missing field: ${label}`)
    return wrapper.children.find(child => ['INPUT', 'SELECT'].includes(child.tagName))
  }
  return {
    copied, field, all,
    text: () => all().map(el => el.text).join(' '),
    copyButton: () => all().find(el => el.props.class?.includes('ptu-copy-btn')),
    async set(label, value) {
      field(label).props['onUpdate:modelValue'](value)
      await nextTick()
    },
    async preset(label) {
      const btn = all().find(el => el.tagName === 'BUTTON' && el.text === label)
      assert.ok(btn, `missing preset button: ${label}`)
      btn.props.onClick()
      await nextTick()
    },
    close() {
      app.unmount()
      for (const [key, descriptor] of [
        ['document', oldDocument], ['Document', oldDocumentClass],
        ['ShadowRoot', oldShadowRootClass], ['navigator', oldNavigator],
      ]) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else delete globalThis[key]
      }
    },
  }
}

function assertBlocked(calculator, label) {
  assert.equal(calculator.copyButton().props.disabled, true)
  assert.ok(calculator.all().some(el => el.props.role === 'alert' && el.props.id === 'ptu-input-errors'))
  assert.ok(!calculator.all().some(el => ['ptu-results', 'ptu-bars'].includes(el.props.class)))
  assert.equal(calculator.field(label).props['aria-invalid'], true)
}

test('includes GPT-6.2 Sol and GPT-6.2 Astra with verified Microsoft Learn TPM/PTU & Regional increments', async () => {
  const calculator = mountCalculator()
  try {
    const models = calculator.field('Target Foundry Model').options.map(option => option.props.value)
    assert.ok(models.includes('gpt-6.2-sol'))
    assert.ok(models.includes('gpt-6.2-astra'))
    assert.equal(models.length, 9)

    // Test GPT-6.2 Sol (2,950 Norm TPM/PTU, 0.05 read, 1.25 30m write)
    await calculator.set('Target Foundry Model', 'gpt-6.2-sol')
    await calculator.set('Deployment Scope', 'global-dz')
    await calculator.set('Steady Peak RPM', 100)
    await calculator.set('Avg Input Tokens', 10000)
    await calculator.set('Avg Output Tokens', 500)
    await calculator.set('Cached Input Share', 80)
    await calculator.set('Cache Write TTL', '30m')
    await calculator.set('Steady-State Read/Write Ratio', 10)
    // cachedTok=800k*0.05=40k, writeTok=80k*1.25=100k, ord=120k*1=120k, out=50k*5=250k => 510,000 Norm TPM / 2,950 = 172.88 => 175 PTUs (Global/DZ 5-step)
    assert.match(calculator.text(), /175 PTUs/)
    assert.match(calculator.text(), /C\(10\) = 0\.159/)
    assert.match(calculator.text(), /k ≥ 1 read/)

    // Switch to Regional scope (25-PTU min & 25-PTU increment for gpt-6.2-sol)
    await calculator.set('Deployment Scope', 'regional')
    // 172.88 rounded up to 25-PTU increment => 175 PTUs; let's test 120 RPM where 25-step differs
    await calculator.set('Steady Peak RPM', 110)
    // 510k * 1.1 = 561,000 / 2,950 = 190.17 => 200 PTUs on Regional (25-step)
    assert.match(calculator.text(), /200 PTUs/)

    // Switch to 12h TTL (2.50x write) at k = 1 -> net write penalty (+27.5% penalty, break-even requires k >= 2 reads)
    await calculator.set('Cache Write TTL', '12h')
    await calculator.set('Steady-State Read/Write Ratio', 1)
    assert.match(calculator.text(), /C\(1\) = 1\.275/)
    assert.match(calculator.text(), /k ≥ 2 reads/)
    assert.match(calculator.text(), /\+27\.5% net write penalty/)
    // Verify net write-penalty UI shows added PTUs (not "Saves 0 PTUs") and keeps bar widths <= 100%
    assert.match(calculator.text(), /Caching adds \+/)
    assert.doesNotMatch(calculator.text(), /Saves 0 PTUs/)
    const barFills = calculator.all().filter(el => el.props.class?.includes('ptu-bar-fill'))
    assert.equal(barFills.length, 2)
    for (const bar of barFills) {
      const pct = Number.parseFloat(String(bar.props.style?.width || '0'))
      assert.ok(pct >= 8 && pct <= 100, `Bar width must stay within [8, 100], got ${pct}%`)
    }
    await calculator.copyButton().props.onClick()
    assert.match(calculator.copied.at(-1), /write penalty/)

    // Test GPT-6.2 Astra (750 Norm TPM/PTU, 0.05 read)
    await calculator.set('Target Foundry Model', 'gpt-6.2-astra')
    await calculator.set('Deployment Scope', 'global-dz')
    await calculator.set('Cache Write TTL', '30m')
    await calculator.set('Steady Peak RPM', 10)
    await calculator.set('Avg Input Tokens', 10000)
    await calculator.set('Avg Output Tokens', 500)
    await calculator.set('Cached Input Share', 80)
    await calculator.set('Steady-State Read/Write Ratio', 10)
    // 51,000 / 750 = 68.0 => 70 PTUs (5-step)
    assert.match(calculator.text(), /70 PTUs/)
  } finally {
    calculator.close()
  }
})

test('default gpt-5.6-terra 2.56x baseline, sub-1024 validation, and unsupported models behave cleanly', async () => {
  const calculator = mountCalculator()
  try {
    assert.match(calculator.text(), /170 PTUs/)
    assert.match(calculator.text(), /435 PTUs \(2\.56/)

    await calculator.set('Target Foundry Model', 'unknown-model')
    assertBlocked(calculator, 'Target Foundry Model')

    await calculator.preset('Document Review Agent (5.6 Terra)')
    assert.equal(calculator.copyButton().props.disabled, false)

    await calculator.set('Avg Input Tokens', 1023)
    assertBlocked(calculator, 'Cached Input Share')

    await calculator.set('Cached Input Share', 0)
    assert.equal(calculator.copyButton().props.disabled, false)
  } finally {
    calculator.close()
  }
})

test('shareable URL hydrates model, scope, ttl, rw, and seasonal surge parameters', async () => {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const replaced = []
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: {
        origin: 'https://jluocsa.github.io',
        pathname: '/azure-llm-inference-economics/calculator/',
        search: '?model=gpt-6.2-sol&scope=regional&rpm=120&in=12000&out=500&hit=82&ttl=12h&rw=20&surge=4&months=2',
        hash: '#ptu',
      },
      history: {
        replaceState(_s, _t, url) { replaced.push(url) },
      },
    },
  })
  const calculator = mountCalculator()
  try {
    await nextTick()
    assert.equal(calculator.field('Steady Peak RPM').value, 120)
    assert.equal(calculator.field('Avg Input Tokens').value, 12000)
    assert.equal(calculator.field('Avg Output Tokens').value, 500)
    assert.equal(calculator.field('Cached Input Share').value, 82)
    assert.equal(calculator.field('Steady-State Read/Write Ratio').value, 20)
    await calculator.copyButton().props.onClick()
    assert.match(calculator.copied.at(-1), /gpt-6\.2-sol \(2026-11-17\)/)
    assert.match(calculator.copied.at(-1), /Regional Provisioned/)
    assert.match(calculator.copied.at(-1), /12h TTL/)
    const shareBtn = calculator.all().find(el => el.props.class?.includes('ptu-share-btn'))
    await shareBtn.props.onClick()
    assert.equal(
      calculator.copied.at(-1),
      'https://jluocsa.github.io/azure-llm-inference-economics/calculator/?model=gpt-6.2-sol&scope=regional&rpm=120&in=12000&out=500&hit=82&ttl=12h&rw=20&surge=4&months=2#ptu',
    )
    assert.equal(replaced.at(-1), calculator.copied.at(-1))
  } finally {
    calculator.close()
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow)
    else delete globalThis.window
  }
})

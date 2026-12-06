import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import EconomicsLanding from './components/EconomicsLanding.vue'
import IntroVideoShowcase from './components/IntroVideoShowcase.vue'
import PageBrief from './components/PageBrief.vue'
import PlaybookMeta from './components/PlaybookMeta.vue'
import PtuCalculator from './components/PtuCalculator.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('EconomicsLanding', EconomicsLanding)
    app.component('IntroVideoShowcase', IntroVideoShowcase)
    app.component('PageBrief', PageBrief)
    app.component('PlaybookMeta', PlaybookMeta)
    app.component('PtuCalculator', PtuCalculator)
  },
} satisfies Theme

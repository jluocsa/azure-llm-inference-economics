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
  enhanceApp({ app, router }) {
    app.component('EconomicsLanding', EconomicsLanding)
    app.component('IntroVideoShowcase', IntroVideoShowcase)
    app.component('PageBrief', PageBrief)
    app.component('PlaybookMeta', PlaybookMeta)
    app.component('PtuCalculator', PtuCalculator)

    if (typeof window !== 'undefined') {
      let lastTrackedPath = window.location.pathname
      const prevAfterRouteChange = router.onAfterRouteChange
      router.onAfterRouteChange = (to: string) => {
        prevAfterRouteChange?.(to)
        const nextPath = new URL(to, window.location.origin).pathname
        if (nextPath !== lastTrackedPath) {
          lastTrackedPath = nextPath
          window.setTimeout(() => {
            const gc = (window as Window & { goatcounter?: { count?: (vars?: Record<string, unknown>) => void } })
              .goatcounter
            gc?.count?.({ path: nextPath, title: document.title })
          }, 0)
        }
      }
    }
  },
} satisfies Theme

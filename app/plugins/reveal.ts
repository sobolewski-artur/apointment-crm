/**
 * `v-reveal` / `v-reveal="delayMs"` - fades an element up when it scrolls into view.
 *
 * Progressive enhancement: the server renders everything visible, and the directive only
 * hides elements that start out below the fold, so there is no flash on first paint and
 * content still shows without JS or with reduced motion. Elements already on screen when a
 * page is opened by client-side navigation animate in straight away (with their stagger).
 * The helper classes are removed once the animation ends so the element's own transitions
 * (e.g. hover effects) work normally afterwards.
 */
import type { Directive } from 'vue'

declare module 'vue' {
  interface GlobalDirectives {
    vReveal: Directive<HTMLElement, number | undefined>
  }
}

const REVEAL = 'reveal'
const VISIBLE = 'is-visible'

export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | undefined
  const cleanups = new WeakMap<HTMLElement, () => void>()

  function finish(el: HTMLElement) {
    cleanups.get(el)?.()
    cleanups.delete(el)
    el.classList.remove(REVEAL, VISIBLE)
    el.style.removeProperty('--reveal-delay')
  }

  function show(el: HTMLElement) {
    observer?.unobserve(el)
    el.classList.add(VISIBLE)
    const delay = Number.parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0
    const onEnd = (e: TransitionEvent) => e.target === el && e.propertyName === 'opacity' && finish(el)
    // Fallback in case transitionend never fires (element hidden, tab in background, ...)
    const timer = window.setTimeout(() => finish(el), delay + 1200)
    el.addEventListener('transitionend', onEnd)
    cleanups.set(el, () => {
      el.removeEventListener('transitionend', onEnd)
      window.clearTimeout(timer)
    })
  }

  function getObserver() {
    observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) show(entry.target as HTMLElement)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    return observer
  }

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    getSSRProps: () => ({}),

    mounted(el, { value: delay = 0 }) {
      if (!('IntersectionObserver' in window)) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const inView = el.getBoundingClientRect().top < window.innerHeight
      // Already painted by the server on first load - leave it alone
      if (inView && nuxtApp.isHydrating) return

      el.style.setProperty('--reveal-delay', `${delay}ms`)
      el.classList.add(REVEAL)

      if (inView) {
        // Let the hidden state paint first so the transition runs
        requestAnimationFrame(() => requestAnimationFrame(() => show(el)))
      }
      else {
        getObserver().observe(el)
      }
    },

    beforeUnmount(el) {
      observer?.unobserve(el)
      cleanups.get(el)?.()
      cleanups.delete(el)
    },
  })
})

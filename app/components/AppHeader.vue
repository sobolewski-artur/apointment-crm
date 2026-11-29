<script setup lang="ts">
const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()
const { count } = useCart()

const links = [
  { to: '/', label: 'nav.home' },
  { to: '/treatments', label: 'nav.treatments' },
  { to: '/booking', label: 'nav.booking' },
]

const menuOpen = ref(false)
const menuButton = ref<HTMLButtonElement>()

function closeMenu({ restoreFocus = false } = {}) {
  if (!menuOpen.value) return
  menuOpen.value = false
  if (restoreFocus) menuButton.value?.focus()
}

// Navigating (including switching language) closes the menu
watch(() => route.fullPath, () => closeMenu())

// Stop the page scrolling behind the open menu
useHead({ bodyAttrs: { class: () => (menuOpen.value ? 'overflow-hidden md:overflow-auto' : '') } })

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMenu({ restoreFocus: true })
}

// The burger is hidden from md up: close the menu if the viewport grows past it
let desktop: MediaQueryList | undefined
const onBreakpoint = (e: MediaQueryListEvent) => e.matches && closeMenu()

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  desktop = window.matchMedia('(min-width: 48rem)')
  desktop.addEventListener('change', onBreakpoint)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  desktop?.removeEventListener('change', onBreakpoint)
})
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-stone-200/70 bg-stone-50/85 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
      <NuxtLinkLocale to="/" class="font-serif text-xl font-semibold tracking-tight text-stone-900">
        Aura <span class="text-rose-500">Beauty</span>
      </NuxtLinkLocale>

      <nav class="ml-8 hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex">
        <NuxtLinkLocale
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="transition hover:text-stone-900"
          exact-active-class="text-rose-600"
        >
          {{ t(link.label) }}
        </NuxtLinkLocale>
      </nav>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <div class="hidden rounded-full bg-stone-200/60 p-0.5 text-xs font-semibold md:flex" :aria-label="t('nav.language')">
          <NuxtLink
            v-for="l in locales"
            :key="l.code"
            :to="switchLocalePath(l.code)"
            class="flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 uppercase transition"
            :class="l.code === locale ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'"
            :aria-current="l.code === locale ? 'true' : undefined"
          >
            {{ l.code }}
          </NuxtLink>
        </div>

        <NuxtLinkLocale
          to="/booking"
          class="relative rounded-full p-2 text-stone-700 transition hover:bg-stone-200/60"
          :aria-label="t('nav.cart')"
        >
          <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
          </svg>
          <span
            v-if="count"
            class="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white"
          >
            {{ count }}
          </span>
        </NuxtLinkLocale>

        <button
          ref="menuButton"
          type="button"
          class="-mr-2 rounded-full p-2 text-stone-700 transition hover:bg-stone-200/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 md:hidden"
          :aria-label="t('nav.menu')"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          @click="menuOpen = !menuOpen"
        >
          <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path v-if="menuOpen" stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div
        v-if="menuOpen"
        id="mobile-menu"
        class="absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-stone-200 bg-stone-50 shadow-xl shadow-stone-900/5 md:hidden"
      >
        <nav class="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <ul class="divide-y divide-stone-200/70">
            <li v-for="link in links" :key="link.to">
              <NuxtLinkLocale
                :to="link.to"
                class="flex items-center justify-between py-3.5 text-base font-medium text-stone-700 transition hover:text-stone-900"
                exact-active-class="text-rose-600!"
                @click="closeMenu()"
              >
                {{ t(link.label) }}
                <svg class="size-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </NuxtLinkLocale>
            </li>
          </ul>
        </nav>

        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 border-t border-stone-200/70 px-4 py-4 sm:px-6">
          <span class="text-sm text-stone-500">{{ t('nav.language') }}</span>
          <div class="flex rounded-full bg-stone-200/60 p-0.5 text-sm font-semibold">
            <NuxtLink
              v-for="l in locales"
              :key="l.code"
              :to="switchLocalePath(l.code)"
              class="flex min-h-10 items-center justify-center rounded-full px-4 transition"
              :class="l.code === locale ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'"
              :aria-current="l.code === locale ? 'true' : undefined"
              @click="closeMenu()"
            >
              {{ l.name ?? l.code }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Teleported: the header's backdrop-blur would otherwise clip a fixed overlay to the header box -->
    <Teleport to="#teleports">
      <Transition
        enter-active-class="transition-opacity duration-200 motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-150 motion-reduce:transition-none"
        leave-to-class="opacity-0"
      >
        <div
          v-if="menuOpen"
          aria-hidden="true"
          class="fixed inset-0 z-20 bg-stone-900/20 md:hidden"
          @click="closeMenu()"
        />
      </Transition>
    </Teleport>
  </header>
</template>

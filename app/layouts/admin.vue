<script setup lang="ts">
const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()
const route = useRoute()
const { user, isAdmin, logout } = useAdminAuth()
const { open: menuOpen, button: menuButton, close: closeMenu, toggle: toggleMenu } = useMobileMenu()

useSeoMeta({ robots: 'noindex, nofollow' })

// Signed out (here or in another tab) while on a protected page -> back to login
watch(user, (u) => {
  if (!u && !route.path.endsWith('/admin/login')) navigateTo(localePath('/admin/login'))
})

async function signOut() {
  closeMenu()
  await logout()
  await navigateTo(localePath('/admin/login'))
}
</script>

<template>
  <div class="min-h-screen bg-stone-100">
    <header class="sticky top-0 z-30 border-b border-stone-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <NuxtLinkLocale to="/admin" class="font-serif text-lg font-semibold text-stone-900">
          Aura <span class="text-rose-500">Beauty</span>
          <span class="ml-1 rounded-md bg-stone-900 px-1.5 py-0.5 align-middle font-sans text-[11px] font-semibold uppercase tracking-wider text-white">
            {{ t('admin.badge') }}
          </span>
        </NuxtLinkLocale>

        <div class="ml-auto hidden items-center gap-2 text-sm md:flex">
          <div class="flex rounded-full bg-stone-100 p-0.5 text-xs font-semibold" :aria-label="t('nav.language')">
            <NuxtLink
              v-for="l in locales"
              :key="l.code"
              :to="switchLocalePath(l.code)"
              class="flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 uppercase"
              :class="l.code === locale ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'"
              :aria-current="l.code === locale ? 'true' : undefined"
            >
              {{ l.code }}
            </NuxtLink>
          </div>
          <NuxtLinkLocale to="/" class="rounded-lg px-3 py-2 text-stone-600 hover:bg-stone-100">
            {{ t('admin.viewSite') }}
          </NuxtLinkLocale>
          <template v-if="user && isAdmin">
            <span class="max-w-48 truncate text-stone-500">{{ user.email }}</span>
            <button type="button" class="rounded-lg px-3 py-2 font-medium text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50" @click="signOut">
              {{ t('admin.signOut') }}
            </button>
          </template>
        </div>

        <button
          ref="menuButton"
          type="button"
          class="-mr-2 ml-auto rounded-full p-2 text-stone-700 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 md:hidden"
          :aria-label="t('nav.menu')"
          :aria-expanded="menuOpen"
          aria-controls="admin-mobile-menu"
          @click="toggleMenu"
        >
          <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path v-if="menuOpen" stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </div>

      <Transition
        enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
        enter-from-class="-translate-y-2 opacity-0"
        leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <div
          v-if="menuOpen"
          id="admin-mobile-menu"
          class="absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-stone-200 bg-white shadow-xl shadow-stone-900/5 md:hidden"
        >
          <div class="mx-auto max-w-7xl divide-y divide-stone-100 px-4 sm:px-6">
            <div v-if="user && isAdmin" class="py-4 text-sm">
              <div class="text-stone-500">{{ t('admin.signedInAs') }}</div>
              <div class="truncate font-medium text-stone-900">{{ user.email }}</div>
            </div>

            <NuxtLinkLocale
              to="/"
              class="flex items-center justify-between py-3.5 text-base font-medium text-stone-700 transition hover:text-stone-900"
              @click="closeMenu()"
            >
              {{ t('admin.viewSite') }}
              <svg class="size-4 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </NuxtLinkLocale>

            <div class="flex items-center justify-between gap-4 py-4">
              <span class="text-sm text-stone-500">{{ t('nav.language') }}</span>
              <div class="flex rounded-full bg-stone-100 p-0.5 text-sm font-semibold">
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

            <div v-if="user && isAdmin" class="py-4">
              <button
                type="button"
                class="w-full rounded-xl px-4 py-3 text-sm font-semibold text-stone-700 ring-1 ring-stone-300 transition hover:bg-stone-50"
                @click="signOut"
              >
                {{ t('admin.signOut') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Teleported so the overlay sits below the header instead of inside its stacking context -->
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

    <main class="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <slot />
    </main>
  </div>
</template>

/**
 * State and behaviour for a header burger menu shown below the `md` breakpoint.
 * Closes on navigation, Escape (returning focus to the toggle button) and when the
 * viewport grows past the breakpoint; locks page scroll while open.
 */
export function useMobileMenu() {
  const route = useRoute()

  const open = ref(false)
  const button = ref<HTMLButtonElement>()

  function close({ restoreFocus = false } = {}) {
    if (!open.value) return
    open.value = false
    if (restoreFocus) button.value?.focus()
  }

  function toggle() {
    open.value = !open.value
  }

  // Navigating (including switching language) closes the menu
  watch(() => route.fullPath, () => close())

  // Stop the page scrolling behind the open menu
  useHead({ bodyAttrs: { class: () => (open.value ? 'overflow-hidden md:overflow-auto' : '') } })

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') close({ restoreFocus: true })
  }

  // The burger is hidden from md up: close the menu if the viewport grows past it
  let desktop: MediaQueryList | undefined
  const onBreakpoint = (e: MediaQueryListEvent) => e.matches && close()

  onMounted(() => {
    document.addEventListener('keydown', onKeydown)
    desktop = window.matchMedia('(min-width: 48rem)')
    desktop.addEventListener('change', onBreakpoint)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown)
    desktop?.removeEventListener('change', onBreakpoint)
  })

  return { open, button, close, toggle }
}

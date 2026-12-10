<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { onKeyStroke } from '@/composables/onKeyStroke'
import { Menu, X } from '@lucide/vue'
import AppLogo from './AppLogo.vue'
import AppNav from './AppNav.vue'
import ThemeToggle from './ThemeToggle.vue'

const isMenuOpen = ref(false)

const route = useRoute()
watch(
  () => route.fullPath,
  () => (isMenuOpen.value = false),
)

onKeyStroke('Escape', () => (isMenuOpen.value = false))
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-surface-200 bg-surface-50/90 backdrop-blur md:hidden dark:border-surface-800 dark:bg-surface-900/90"
  >
    <div class="flex items-center justify-between gap-2 px-4 py-2">
      <AppLogo />
      <div class="flex items-center gap-1">
        <ThemeToggle />
        <button
          type="button"
          class="inline-flex size-9 items-center justify-center rounded-md hover:bg-surface-200 dark:hover:bg-surface-800"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-menu"
          :aria-label="isMenuOpen ? 'Fechar menu' : 'Abrir menu'"
          @click="isMenuOpen = !isMenuOpen"
        >
          <X v-if="isMenuOpen" class="size-5" aria-hidden="true" />
          <Menu v-else class="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-100 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <div
        v-if="isMenuOpen"
        id="mobile-menu"
        class="flex flex-col gap-4 border-t border-surface-200 px-4 pt-2 pb-4 dark:border-surface-800"
      >
        <AppNav />
      </div>
    </Transition>
  </header>

  <aside
    class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r border-surface-200 bg-surface-50 p-4 md:flex dark:border-surface-800 dark:bg-surface-900"
  >
    <div class="flex items-center justify-between">
      <AppLogo />
      <ThemeToggle />
    </div>
    <AppNav />
  </aside>
</template>

import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import { type QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import type { Component } from 'vue'
import { routes } from '@/router'
import { createAppQueryClient } from '@/queries/queryClient'

interface MountOptions {
  route?: string
  props?: Record<string, unknown>
  queryClient?: QueryClient
  stubs?: Record<string, boolean>
}

export function createTestQueryClient() {
  const client = createAppQueryClient()
  client.setDefaultOptions({
    queries: { ...client.getDefaultOptions().queries, gcTime: Infinity },
  })
  return client
}

export async function mountWithPlugins(component: Component, options: MountOptions = {}) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(options.route ?? '/calendario')
  const queryClient = options.queryClient ?? createTestQueryClient()

  const wrapper = mount(component, {
    props: options.props,
    global: {
      plugins: [
        [PrimeVue, { unstyled: true }],
        ToastService,
        createPinia(),
        router,
        [VueQueryPlugin, { queryClient }],
      ],
      stubs: options.stubs,
    },
    attachTo: document.body,
  })

  return { wrapper, router, queryClient }
}

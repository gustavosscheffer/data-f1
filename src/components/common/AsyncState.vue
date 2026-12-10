<script setup lang="ts">
import Button from '@/volt/Button.vue'
import Message from '@/volt/Message.vue'
import Skeleton from '@/volt/Skeleton.vue'
import EmptyState from './EmptyState.vue'
import { isRateLimitError } from '@/api/http'

withDefaults(
  defineProps<{
    isLoading: boolean
    error: Error | string | null
    isEmpty?: boolean
    emptyMessage?: string
  }>(),
  { isEmpty: false, emptyMessage: 'Nenhum dado encontrado.' },
)

const emit = defineEmits<{ retry: [] }>()

function messageOf(error: Error | string) {
  if (typeof error === 'string') return error
  if (isRateLimitError(error))
    return 'a API recusou o acesso (muitas requisições ou falha de rede). Aguarde alguns segundos.'
  return error.message
}
</script>

<template>
  <Message v-if="error" severity="error" role="alert">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span>Não foi possível carregar os dados: {{ messageOf(error) }}</span>
      <Button label="Tentar novamente" size="small" severity="danger" @click="emit('retry')" />
    </div>
  </Message>

  <slot v-else-if="isLoading" name="loading">
    <div class="flex flex-col gap-3" aria-busy="true" aria-label="Carregando">
      <Skeleton v-for="n in 8" :key="n" height="2.5rem" />
    </div>
  </slot>

  <EmptyState v-else-if="isEmpty" :message="emptyMessage" />

  <slot v-else />
</template>

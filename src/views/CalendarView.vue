<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Message from '@/volt/Message.vue'
import Skeleton from '@/volt/Skeleton.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import NextRaceCard from '@/components/calendar/NextRaceCard.vue'
import RaceCard from '@/components/calendar/RaceCard.vue'
import { useQuery } from '@tanstack/vue-query'
import { scheduleQuery } from '@/queries/f1'
import { findNextRace, getRaceStatus } from '@/utils/race'

const { data, error, isPending, refetch } = useQuery(scheduleQuery('current'))

const races = computed(() => data.value ?? [])
const season = computed(() => races.value[0]?.season)
const nextRace = computed(() => findNextRace(races.value))
</script>

<template>
  <div class="mx-auto flex max-w-6xl flex-col gap-6">
    <PageHeader eyebrow="Temporada" subtitle="Horários no seu fuso local.">
      <template #title>
        Calendário <span v-if="season" class="text-primary">{{ season }}</span>
      </template>
    </PageHeader>

    <AsyncState
      :is-loading="isPending"
      :error="error"
      :is-empty="!races.length"
      empty-message="O calendário desta temporada ainda não foi publicado."
      @retry="refetch()"
    >
      <template #loading>
        <Skeleton height="16rem" />
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton v-for="n in 6" :key="n" height="9rem" />
        </div>
      </template>

      <NextRaceCard v-if="nextRace" :race="nextRace" />
      <Message v-else severity="info">
        A temporada {{ season }} foi encerrada. O calendário da próxima ainda não foi publicado.
      </Message>

      <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <RouterLink
          v-for="race in races"
          :key="race.round"
          :to="{ name: 'race', params: { season: race.season, round: race.round } }"
          class="transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <RaceCard :race="race" :status="getRaceStatus(race, nextRace)" />
        </RouterLink>
      </section>
    </AsyncState>
  </div>
</template>

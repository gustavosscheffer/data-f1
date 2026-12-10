import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Driver } from '@/api/jolpica'

const MAX_RECENT = 5

export const useDriversStore = defineStore('drivers', () => {
  const recentDrivers = ref<Driver[]>([])

  function markAsViewed(driver: Driver) {
    recentDrivers.value = [
      driver,
      ...recentDrivers.value.filter(({ driverId }) => driverId !== driver.driverId),
    ].slice(0, MAX_RECENT)
  }

  return { recentDrivers, markAsViewed }
})

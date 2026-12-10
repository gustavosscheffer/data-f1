import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { makeDriver } from '@/test/fixtures'
import { useDriversStore } from '../drivers'

describe('useDriversStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('mantém os 5 pilotos mais recentes, do último visto para o primeiro, sem repetir', () => {
    const store = useDriversStore()

    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'b']) store.markAsViewed(makeDriver(id))

    expect(store.recentDrivers.map((d) => d.driverId)).toEqual(['b', 'f', 'e', 'd', 'c'])
  })
})

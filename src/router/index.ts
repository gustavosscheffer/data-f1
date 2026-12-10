import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteRecordRaw,
} from 'vue-router'

function raceProps(route: RouteLocationNormalized) {
  return { season: Number(route.params.season), round: Number(route.params.round) }
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/calendario',
    name: 'calendar',
    component: () => import('@/views/CalendarView.vue'),
  },
  {
    path: '/classificacao',
    name: 'standings',
    component: () => import('@/views/StandingsView.vue'),
  },
  {
    path: '/corridas/:season(\\d+)/:round(\\d+)',
    component: () => import('@/views/RaceView.vue'),
    props: raceProps,
    children: [
      {
        path: '',
        name: 'race',
        component: () => import('@/views/race/RaceResultsPanel.vue'),
        props: raceProps,
      },
      {
        path: 'analise',
        name: 'race-analysis',
        component: () => import('@/views/race/RaceAnalysisPanel.vue'),
        props: raceProps,
      },
      {
        path: 'replay',
        name: 'race-replay',
        component: () => import('@/views/race/RaceReplayPanel.vue'),
        props: raceProps,
      },
    ],
  },
  {
    path: '/pilotos/:driverId',
    name: 'driver',
    component: () => import('@/views/DriverView.vue'),
    props: true,
  },
  {
    path: '/comparar',
    name: 'compare',
    component: () => import('@/views/CompareView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

export default router

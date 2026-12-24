import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/demo/trucking',
    name: 'trucking-demo',
    component: () => import('@/pages/trucking/TruckingDashboard.vue'),
    meta: { guest: true, public: true },
  },
  {
    path: '/order/:tableId',
    name: 'public-order',
    component: () => import('@/pages/public/PublicOrder.vue'),
    meta: { guest: true, public: true },
  },
]

export default routes

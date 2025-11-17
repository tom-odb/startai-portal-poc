import { createRouter, createWebHistory } from 'vue-router'
import TimelineView from '../views/TimelineView.vue'
import OpportunitiesView from '../views/OpportunitiesView.vue'
import ClientSelectView from '../views/ClientSelectView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'clients',
      component: ClientSelectView
    },
    {
      path: '/:clientId/timeline',
      name: 'timeline',
      component: TimelineView
    },
    {
      path: '/:clientId/opportunities',
      name: 'opportunities',
      component: OpportunitiesView
    }
  ]
})

export default router

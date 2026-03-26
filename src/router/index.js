import { createRouter, createWebHistory } from 'vue-router'
import LoginView    from '@/views/LoginView.vue'
import LayoutShell  from '@/views/LayoutShell.vue'
import EnvioView    from '@/views/EnvioView.vue'
import ContactosView from '@/views/ContactosView.vue'
import LogsView     from '@/views/LogsView.vue'
import DashboardKpiView from '@/views/DashboardKpiView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'login', component: LoginView, meta: { public: true } },
    {
      path: '/panel',
      component: LayoutShell,
      children: [
        { path: '',         redirect: { name: 'envios' } },
        { path: 'envios',   name: 'envios',    component: EnvioView },
        { path: 'contactos',name: 'contactos', component: ContactosView },
        { path: 'logs',     name: 'logs',      component: LogsView },
        { path: 'kpis',     name: 'kpis',      component: DashboardKpiView },
      ],
    },
  ],
})

// Guard de autenticación
router.beforeEach((to) => {
  const token    = localStorage.getItem('token')
  const isPublic = to.meta.public === true

  if (isPublic) {
    if (token && to.name === 'login') return { name: 'envios' }
    return true
  }

  if (!token) return { name: 'login' }
  return true
})

export default router

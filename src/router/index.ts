import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import LoginPage from '../pages/LoginPage.vue'
import RegisterPage from '../pages/RegisterPage.vue'
import TodoPage from '../pages/TodoPage.vue'
import AboutPage from '../pages/AboutPage.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    guestOnly?: boolean
  }
}

const router = createRouter({
  // Hash-режим: прямые ссылки и F5 работают на GitHub Pages без настройки сервера
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/todo' },
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
      meta: { title: 'Вход', guestOnly: true }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterPage,
      meta: { title: 'Регистрация', guestOnly: true }
    },
    {
      path: '/todo',
      name: 'todo',
      component: TodoPage,
      meta: { title: 'Мои задачи', requiresAuth: true }
    },
    {
      path: '/about',
      name: 'about',
      component: AboutPage,
      meta: { title: 'О приложении' }
    },
    { path: '/:pathMatch(.*)*', redirect: '/todo' }
  ]
})

router.beforeEach((to) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.isAuthenticated)
    return { name: 'login' }
  if (to.meta.guestOnly && userStore.isAuthenticated) return { name: 'todo' }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} — To-Do List`
    : 'To-Do List'
})

export default router

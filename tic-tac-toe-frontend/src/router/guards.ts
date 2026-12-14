import type { NavigationGuard } from 'vue-router'
import store from '@/store'

export const requireAuth: NavigationGuard = (to) => {
  if (store.getters['auth/loggedIn']) {
    return true
  }
  return { name: 'home', query: { redirect: to.fullPath } }
}

export const requireGuest: NavigationGuard = () => {
  if (!store.getters['auth/loggedIn']) {
    return true
  }
  return { path: '/games' }
}
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GamesView from '../views/GamesView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import CreateGameView from '../views/CreateGameView.vue'
import AuthRequiredView from '../views/AuthRequiredView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import GameView from '../views/GameView.vue'
import { requireAuth, requireGuest } from './guards'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/games',
      name: 'games',
      component: GamesView,
      beforeEnter: requireAuth,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      beforeEnter: requireGuest,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      beforeEnter: requireGuest,
    },
    {
      path: '/create-game',
      name: 'create-game',
      component: CreateGameView,
      beforeEnter: requireAuth,
    },
    {
      path: '/auth-required',
      name: 'auth-required',
      component: AuthRequiredView,
    },
    {
      path: '/game/:uuid',
      name: 'game',
      component: GameView,
      beforeEnter: requireAuth,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

export default router
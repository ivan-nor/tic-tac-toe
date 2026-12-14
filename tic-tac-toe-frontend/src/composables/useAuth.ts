import { computed } from 'vue'
import { useStore } from 'vuex'
import type { RootState } from '@/store'

export function useAuth() {
  const store = useStore<RootState>()

  const loggedIn = computed(() => store.getters['auth/loggedIn'] as boolean)
  const currentLogin = computed(() => store.state.auth.currentLogin)

  function register(login: string, password: string): Promise<boolean> {
    return store.dispatch('auth/register', { login, password })
  }

  async function login(login: string, password: string): Promise<boolean> {
    return store.dispatch('auth/login', { login, password })
  }

  function logout() {
    return store.dispatch('auth/logout')
  }

  return {
    loggedIn,
    currentLogin,
    register,
    login,
    logout,
  }
}

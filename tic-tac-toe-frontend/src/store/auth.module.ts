import axios from 'axios'
import type { Module } from 'vuex'
import type { AuthState, RootState } from './types'
import {
  clearStoredSession,
  resolveSessionLogin,
  saveSession,
} from './auth.storage'
import { http } from '@/services/http'

const authModule: Module<AuthState, RootState> = {
  namespaced: true,
  state: (): AuthState => ({
    currentLogin: resolveSessionLogin(),
  }),
  getters: {
    loggedIn(state): boolean {
      return state.currentLogin !== null
    },
  },
  mutations: {
    setSession(state, payload: { login: string; password: string }) {
      const login = payload.login.trim()
      state.currentLogin = login
      saveSession({ login, password: payload.password })
    },
    clearSession(state) {
      state.currentLogin = null
      clearStoredSession()
    },
  },
  actions: {
    async register(
      _ctx,
      payload: { login: string; password: string },
    ): Promise<boolean> {
      try {
        await http.post('/auth/register', payload)
        return true
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          return false
        }
        throw error
      }
    },
    async login(
      { commit },
      payload: { login: string; password: string },
    ): Promise<boolean> {
      try {
        await http.post('/auth/login', payload)
        commit('setSession', payload)
        return true
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return false
        }
        throw error
      }
    },
    async logout({ commit, dispatch }) {
      commit('clearSession')
      await dispatch('games/clear', undefined, { root: true })
    },
  },
}

export default authModule

import type { Module } from 'vuex'
import type { Game } from '@/model/game.model'
import {
  fetchGames,
  isJoinable,
  isParticipant,
  joinGame,
} from '@/services/game.service'
import { translate } from '@/i18n'
import { showError } from '@/services/appToast'
import { getHttpErrorMessage } from '@/services/httpErrors'
import type { GamesState, RootState } from './types'

const gamesModule: Module<GamesState, RootState> = {
  namespaced: true,
  state: (): GamesState => ({
    items: [],
    listLoading: false,
    joiningUuid: null,
    error: null,
  }),
  mutations: {
    setItems(state, items: Game[]) {
      state.items = items
    },
    setListLoading(state, loading: boolean) {
      state.listLoading = loading
    },
    setJoiningUuid(state, uuid: string | null) {
      state.joiningUuid = uuid
    },
    setError(state, error: string | null) {
      state.error = error
    },
    reset(state) {
      state.items = []
      state.listLoading = false
      state.joiningUuid = null
      state.error = null
    },
  },
  actions: {
    clear({ commit }) {
      commit('reset')
    },
    async joinFromList({ commit, rootState }, game: Game): Promise<Game | null> {
      const login = rootState.auth.currentLogin
      if (!login) {
        return null
      }

      if (isParticipant(game, login)) {
        return game
      }

      if (!isJoinable(game)) {
        const message = translate('games.cannotJoin')
        commit('setError', message)
        showError(message)
        return null
      }

      commit('setError', null)
      commit('setJoiningUuid', game.uuid)
      try {
        await joinGame(game.uuid, login)
        return { ...game, opponentLogin: login }
      } catch (e) {
        const message = getHttpErrorMessage(e)
        commit('setError', message)
        showError(message)
        return null
      } finally {
        commit('setJoiningUuid', null)
      }
    },
    async loadGames({ commit, rootState }) {
      const login = rootState.auth.currentLogin
      if (!login) {
        commit('reset')
        return
      }

      commit('setError', null)
      commit('setListLoading', true)
      try {
        const items = await fetchGames(login)
        commit('setItems', items)
      } catch (e) {
        const message = getHttpErrorMessage(e)
        commit('setError', message)
        showError(message, 'games-list')
      } finally {
        commit('setListLoading', false)
      }
    },
  },
}

export default gamesModule

import { createStore } from 'vuex'
import authModule from './auth.module'
import gamesModule from './games.module'
import type { RootState } from './types'

export type { RootState } from './types'

const store = createStore<RootState>({
  modules: {
    auth: authModule,
    games: gamesModule,
  },
})

export default store

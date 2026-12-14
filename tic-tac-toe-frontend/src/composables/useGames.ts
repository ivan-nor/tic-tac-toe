import { computed } from 'vue'
import { useStore } from 'vuex'
import type { Game } from '@/model/game.model'
import type { RootState } from '@/store'

export function useGames() {
  const store = useStore<RootState>()

  const games = computed(() => store.state.games.items)
  const listLoading = computed(() => store.state.games.listLoading)
  const joiningUuid = computed(() => store.state.games.joiningUuid)
  const error = computed(() => store.state.games.error)

  function loadGames() {
    return store.dispatch('games/loadGames')
  }

  function joinFromList(game: Game): Promise<Game | null> {
    return store.dispatch('games/joinFromList', game)
  }

  return {
    games,
    listLoading,
    joiningUuid,
    error,
    loadGames,
    joinFromList,
  }
}

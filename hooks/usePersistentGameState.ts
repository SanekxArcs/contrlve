import { useReducer, useEffect, useRef } from "react"
import { gameReducer, initialState } from "~hooks/useGameState"
import type { GameState, GameAction } from "~hooks/useGameState"

const STORAGE_KEY = "contrlve_v1"

export function usePersistentGameState(): [GameState, React.Dispatch<GameAction>] {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  const loadedRef = useRef(false)

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const saved = result[STORAGE_KEY] as GameState | undefined
      if (saved && saved.phase && saved.phase !== "idle") {
        dispatch({
          type: "SET_STATE",
          state: { ...saved, timerRunning: false }
        })
      }
      loadedRef.current = true
    })
  }, [])

  useEffect(() => {
    if (!loadedRef.current) return
    if (state.phase === "idle") {
      chrome.storage.local.remove(STORAGE_KEY)
    } else {
      chrome.storage.local.set({ [STORAGE_KEY]: state })
    }
  }, [state])

  return [state, dispatch]
}

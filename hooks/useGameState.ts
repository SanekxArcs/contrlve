import { useReducer } from "react"
import type { Participant } from "~lib/detectParticipants"

export type GamePhase =
  | "idle"
  | "setup"
  | "assigning"
  | "ready"
  | "playing"
  | "guessing"

export interface Team {
  name: string
  score: number
  members: Participant[]
}

export interface GameState {
  phase: GamePhase
  team1: Team
  team2: Team
  unassigned: Participant[]
  currentWords: string[]
  secondsLeft: number
  timerRunning: boolean
  currentTeamTurn: 1 | 2
  roundCount: number
  timerDuration: number
}

export type GameAction =
  | { type: "OPEN"; timerDuration?: number }
  | { type: "SAVE_TEAMS"; team1Name: string; team2Name: string; participants: Participant[] }
  | { type: "ASSIGN"; participantId: string; team: 1 | 2 }
  | { type: "SKIP_PERSON" }
  | { type: "SKIP_ALL" }
  | { type: "ADJUST_SCORE"; team: 1 | 2; delta: 1 | -1 }
  | { type: "START_GAME"; words: string[] }
  | { type: "START_TIMER" }
  | { type: "TICK" }
  | { type: "NEW_ROUND"; words: string[] }
  | { type: "FINISH_EARLY" }
  | { type: "RESET" }
  | { type: "SET_STATE"; state: GameState }

const initialTeam = (name: string): Team => ({ name, score: 0, members: [] })

export const initialState: GameState = {
  phase: "idle",
  team1: initialTeam("Команда 1"),
  team2: initialTeam("Команда 2"),
  unassigned: [],
  currentWords: [],
  secondsLeft: 60,
  timerRunning: false,
  currentTeamTurn: 1,
  roundCount: 0,
  timerDuration: 60
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "OPEN":
      return { ...initialState, phase: "setup", timerDuration: action.timerDuration ?? initialState.timerDuration }

    case "SAVE_TEAMS":
      return {
        ...state,
        phase: action.participants.length > 0 ? "assigning" : "ready",
        team1: { ...initialTeam(action.team1Name) },
        team2: { ...initialTeam(action.team2Name) },
        unassigned: action.participants
      }

    case "ASSIGN": {
      const participant = state.unassigned.find((p) => p.id === action.participantId)
      if (!participant) return state
      const remaining = state.unassigned.filter((p) => p.id !== action.participantId)
      const teamKey = action.team === 1 ? "team1" : "team2"
      return {
        ...state,
        [teamKey]: { ...state[teamKey], members: [...state[teamKey].members, participant] },
        unassigned: remaining,
        phase: remaining.length === 0 ? "ready" : "assigning"
      }
    }

    case "SKIP_PERSON": {
      const remaining = state.unassigned.slice(1)
      return {
        ...state,
        unassigned: remaining,
        phase: remaining.length === 0 ? "ready" : "assigning"
      }
    }

    case "SKIP_ALL":
      return { ...state, phase: "ready", unassigned: [] }

    case "ADJUST_SCORE": {
      const teamKey = action.team === 1 ? "team1" : "team2"
      return {
        ...state,
        [teamKey]: {
          ...state[teamKey],
          score: state[teamKey].score + action.delta
        }
      }
    }

    case "START_GAME":
      return {
        ...state,
        phase: "playing",
        currentWords: action.words,
        secondsLeft: state.timerDuration,
        timerRunning: false
      }

    case "START_TIMER":
      return { ...state, timerRunning: true }

    case "TICK": {
      if (state.secondsLeft <= 1) {
        return { ...state, secondsLeft: 0, timerRunning: false, phase: "guessing" }
      }
      return { ...state, secondsLeft: state.secondsLeft - 1 }
    }

    case "FINISH_EARLY":
      return { ...state, timerRunning: false, phase: "guessing" }

    case "NEW_ROUND":
      return {
        ...state,
        phase: "playing",
        currentWords: action.words,
        secondsLeft: state.timerDuration,
        timerRunning: false,
        currentTeamTurn: state.currentTeamTurn === 1 ? 2 : 1,
        roundCount: state.roundCount + 1
      }

    case "RESET":
      return initialState

    case "SET_STATE":
      return action.state

    default:
      return state
  }
}

export { gameReducer }

export function useGameState() {
  return useReducer(gameReducer, initialState)
}

import React, { useState } from "react"
import type { GameAction, GameState } from "~hooks/useGameState"
import { pickNouns } from "~lib/pickNouns"

interface Props {
  state: GameState
  dispatch: React.Dispatch<GameAction>
}

function ScoreControl({
  team,
  teamNum,
  dispatch
}: {
  team: GameState["team1"]
  teamNum: 1 | 2
  dispatch: React.Dispatch<GameAction>
}) {
  const [bumped, setBumped] = useState(false)

  const adjust = (delta: 1 | -1) => {
    dispatch({ type: "ADJUST_SCORE", team: teamNum, delta })
    if (delta === 1) {
      setBumped(true)
      setTimeout(() => setBumped(false), 350)
    }
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => adjust(-1)}
          className="w-8 h-8 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-red active:scale-90 transition-all text-lg font-bold flex items-center justify-center"
          aria-label="Мінус"
        >
          −
        </button>
        <div className="text-center min-w-[80px]">
          <p className="text-meet-text font-semibold text-sm leading-none mb-1">
            {team.name}
          </p>
          <p
            className={`text-2xl font-bold text-meet-blue transition-all ${bumped ? "animate-score-bump" : ""}`}
          >
            {team.score}
          </p>
        </div>
        <button
          onClick={() => adjust(1)}
          className="w-8 h-8 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-green active:scale-90 transition-all text-lg font-bold flex items-center justify-center"
          aria-label="Плюс"
        >
          +
        </button>
      </div>
      {team.members.length > 0 && (
        <p className="text-meet-muted text-xs">
          {team.members.map((m) => m.name.split(" ")[0]).join(", ")}
        </p>
      )}
    </div>
  )
}

export default function ReadyPhase({ state, dispatch }: Props) {
  const handleStart = () => {
    dispatch({ type: "START_GAME", words: pickNouns(3) })
  }

  return (
    <div className="flex items-center justify-between gap-4 w-full animate-slide-up px-2">
      <ScoreControl team={state.team1} teamNum={1} dispatch={dispatch} />

      <button
        onClick={handleStart}
        className="flex-shrink-0 bg-[#333537] text-meet-text font-bold px-6 h-12 rounded-full text-sm hover:bg-meet-hover active:scale-95 transition-all border border-white/10"
      >
        СТАРТ ГРИ
      </button>

      <ScoreControl team={state.team2} teamNum={2} dispatch={dispatch} />
    </div>
  )
}

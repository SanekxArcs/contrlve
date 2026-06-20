import React, { useState, useEffect } from "react"
import type { GameAction, GameState } from "~hooks/useGameState"
import type { Participant } from "~lib/detectParticipants"

interface Props {
  state: GameState
  dispatch: React.Dispatch<GameAction>
}

function Avatar({ participant }: { participant: Participant }) {
  return (
    <div
      className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white shadow-lg mx-auto mb-2"
      style={{ backgroundColor: participant.avatarColor }}
    >
      {participant.initials}
    </div>
  )
}

function TeamCard({
  team,
  side,
  onClick
}: {
  team: { name: string; members: Participant[] }
  side: "left" | "right"
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1 w-36 min-h-[88px] rounded-full border-2 border-transparent bg-meet-surface hover:bg-meet-hover hover:border-meet-blue active:scale-95 transition-all group"
    >
      <span className="text-meet-text font-semibold text-sm group-hover:text-meet-blue transition-colors">
        {team.name}
      </span>
      <span className="text-meet-muted text-xs">{team.members.length} учасн.</span>
      <span className="text-meet-blue text-xs opacity-0 group-hover:opacity-100 transition-opacity">
        {side === "left" ? "← Додати" : "Додати →"}
      </span>
    </button>
  )
}

export default function AssignPhase({ state, dispatch }: Props) {
  const [animKey, setAnimKey] = useState(0)
  const current = state.unassigned[0]

  useEffect(() => {
    setAnimKey((k) => k + 1)
  }, [current?.id])

  if (!current) return null

  const handleAssign = (team: 1 | 2) => {
    dispatch({ type: "ASSIGN", participantId: current.id, team })
  }

  const remaining = state.unassigned.length

  return (
    <div className="flex flex-col items-center gap-4 animate-slide-up">
      <p className="text-meet-muted text-xs">
        Розподіл учасників · залишилось{" "}
        <span className="text-meet-blue font-medium">{remaining}</span>
      </p>

      <div className="flex items-center gap-6">
        <TeamCard team={state.team1} side="left" onClick={() => handleAssign(1)} />

        <div
          key={animKey}
          className="flex flex-col items-center animate-fade-in"
        >
          <Avatar participant={current} />
          <p className="text-meet-text font-medium text-sm text-center max-w-[120px] truncate">
            {current.name}
          </p>
          <button
            onClick={() => dispatch({ type: "SKIP_PERSON" })}
            className="mt-2 text-meet-muted text-xs hover:text-meet-text transition-colors underline underline-offset-2"
          >
            Пропустити
          </button>
        </div>

        <TeamCard team={state.team2} side="right" onClick={() => handleAssign(2)} />
      </div>

      <button
        onClick={() => dispatch({ type: "SKIP_ALL" })}
        className="text-meet-muted text-xs hover:text-meet-text transition-colors underline underline-offset-2"
      >
        Пропустити всіх
      </button>
    </div>
  )
}

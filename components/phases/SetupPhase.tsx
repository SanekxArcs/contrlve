import React, { useState } from "react"
import type { GameAction } from "~hooks/useGameState"
import { detectParticipants } from "~lib/detectParticipants"

interface Props {
  dispatch: React.Dispatch<GameAction>
}

export default function SetupPhase({ dispatch }: Props) {
  const [team1, setTeam1] = useState("")
  const [team2, setTeam2] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    const name1 = team1.trim() || "Команда 1"
    const name2 = team2.trim() || "Команда 2"
    setLoading(true)
    const participants = await detectParticipants(4000)
    dispatch({ type: "SAVE_TEAMS", team1Name: name1, team2Name: name2, participants })
    setLoading(false)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave()
  }

  return (
    <div className="flex flex-col items-center gap-5 animate-slide-up">
      <p className="text-meet-muted text-sm">Введіть назви команд</p>

      <div className="flex gap-4 w-full max-w-md">
        <input
          className="flex-1 bg-meet-surface border border-meet-border rounded-full px-4 py-2.5 text-meet-text placeholder-meet-muted text-sm focus:border-meet-blue transition-colors"
          placeholder="Назва команди 1"
          value={team1}
          onChange={(e) => setTeam1(e.target.value)}
          onKeyDown={handleKey}
          autoFocus
          maxLength={20}
        />
        <input
          className="flex-1 bg-meet-surface border border-meet-border rounded-full px-4 py-2.5 text-meet-text placeholder-meet-muted text-sm focus:border-meet-blue transition-colors"
          placeholder="Назва команди 2"
          value={team2}
          onChange={(e) => setTeam2(e.target.value)}
          onKeyDown={handleKey}
          maxLength={20}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="bg-meet-blue text-meet-dark font-medium px-8 py-2.5 rounded-full text-sm hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            Шукаємо учасників…
          </span>
        ) : (
          "Зберегти"
        )}
      </button>
    </div>
  )
}

import React, { useState, useEffect } from "react"
import type { GameAction, GameState } from "~hooks/useGameState"
import SetupPhase from "~components/phases/SetupPhase"
import AssignPhase from "~components/phases/AssignPhase"
import ReadyPhase from "~components/phases/ReadyPhase"
import PlayingPhase from "~components/phases/PlayingPhase"
import { GAME_TYPES } from "~data/gameTypes"
import { THEMES } from "~data/themes"
import { getCustomContent } from "~lib/customContent"

interface Props {
  state: GameState
  dispatch: React.Dispatch<GameAction>
  minimized: boolean
  onMinimize: () => void
}

const PHASE_LABELS: Record<string, string> = {
  setup: "Налаштування",
  assigning: "Команди",
  ready: "Готово",
  playing: "Гра",
  guessing: "Гра"
}

const GAME_PHASES = new Set(["ready", "playing", "guessing"])

export default function GamePanel({ state, dispatch, minimized, onMinimize }: Props) {
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null)
  const selectedType = GAME_TYPES.find((t) => t.id === selectedTypeId) ?? null
  const showTypes = GAME_PHASES.has(state.phase)

  useEffect(() => {
    setSelectedTheme(null)
  }, [selectedTypeId])

  const generateTheme = () => {
    const cc = getCustomContent()
    const hiddenSet = new Set(cc.hiddenThemes[selectedTypeId ?? ""] ?? [])
    const builtIn = (THEMES[selectedTypeId ?? ""] ?? []).filter((t) => !hiddenSet.has(t))
    const custom = cc.themes[selectedTypeId ?? ""] ?? []
    const pool = [...builtIn, ...custom]
    if (!pool.length) return
    const available = pool.filter((t) => t !== selectedTheme)
    const pick = available.length ? available : pool
    setSelectedTheme(pick[Math.floor(Math.random() * pick.length)])
  }

  const hidden = minimized || state.phase === "idle"

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-[99999] w-full max-w-3xl px-4 transition-all duration-300 ${
        hidden ? "opacity-0 pointer-events-none translate-y-2" : "opacity-100 pointer-events-auto translate-y-0"
      }`}
      style={{ bottom: "84px" }}
    >
      <div className="bg-[#202124]/97 backdrop-blur-md border border-white/10 rounded-3xl shadow-2xl p-5 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-meet-text font-bold text-sm tracking-wider">КОНТРЛВЕ</span>
            {PHASE_LABELS[state.phase] && (
              <span className="text-meet-muted text-xs"> · {PHASE_LABELS[state.phase]}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {/* Trash — hard reset */}
            <button
              onClick={() => dispatch({ type: "RESET" })}
              className="w-7 h-7 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-red flex items-center justify-center transition-all active:scale-90"
              aria-label="Скинути гру"
              title="Скинути гру"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
              </svg>
            </button>
            {/* Minimize */}
            <button
              onClick={onMinimize}
              className="w-7 h-7 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-text flex items-center justify-center text-base leading-none transition-all active:scale-90"
              aria-label="Згорнути"
              title="Згорнути"
            >
              −
            </button>
          </div>
        </div>

        {/* Game type chips — always visible during ready/playing/guessing */}
        {showTypes && (
          <div className="mb-3">
            <div className="flex gap-1.5 flex-wrap justify-center">
              {GAME_TYPES.map((type) => {
                const active = selectedTypeId === type.id
                return (
                  <button
                    key={type.id}
                    onClick={() => setSelectedTypeId(active ? null : type.id)}
                    className={`
                      px-3 py-1 rounded-full text-xs font-bold tracking-wide transition-all active:scale-95
                      ${
                        active
                          ? "bg-[#f5e642] text-black"
                          : "bg-meet-surface border border-meet-border text-meet-muted hover:text-meet-text hover:border-meet-blue/50"
                      }
                    `}
                  >
                    {type.name}
                  </button>
                )
              })}
            </div>

            {selectedType && (
              <div className="mt-2 bg-meet-surface border border-meet-border rounded-xl px-4 py-2.5 animate-fade-in">
                <p className="text-meet-muted text-xs leading-relaxed text-center">
                  {selectedType.description}
                </p>
                {/* Theme generator */}
                <div className="mt-2.5 flex flex-col items-center gap-2">
                  <button
                    onClick={generateTheme}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-meet-hover border border-meet-border text-meet-text hover:border-meet-blue/50 transition-all active:scale-95"
                  >
                    🎲 Нова тема
                  </button>
                  {selectedTheme && (
                    <p className="text-[#f5e642] text-xs font-semibold text-center animate-fade-in px-2">
                      {selectedTheme}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Divider when types are shown */}
        {showTypes && <div className="border-t border-white/5 mb-3" />}

        {/* Phase content */}
        {state.phase === "setup" && (
          <SetupPhase dispatch={dispatch} />
        )}
        {state.phase === "assigning" && state.unassigned.length > 0 && (
          <AssignPhase state={state} dispatch={dispatch} />
        )}
        {state.phase === "ready" && (
          <ReadyPhase state={state} dispatch={dispatch} />
        )}
        {(state.phase === "playing" || state.phase === "guessing") && (
          <PlayingPhase state={state} dispatch={dispatch} />
        )}
      </div>
    </div>
  )
}

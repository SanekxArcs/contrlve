import React, { useState, useEffect, useRef } from "react"
import type { GameAction, GameState } from "~hooks/useGameState"
import { useTimer } from "~hooks/useTimer"
import { pickNouns } from "~lib/pickNouns"
import { initAudio, playSound } from "~lib/sounds"

interface Props {
  state: GameState
  dispatch: React.Dispatch<GameAction>
}

const CIRCUMFERENCE = 2 * Math.PI * 40

function CircularTimer({ secondsLeft, running }: { secondsLeft: number; running: boolean }) {
  const progress = secondsLeft / 60
  const offset = CIRCUMFERENCE * (1 - progress)
  const color =
    secondsLeft > 30 ? "#81c995" : secondsLeft > 10 ? "#fdd663" : "#f28b82"
  const isEnding = secondsLeft <= 10 && running

  return (
    <div className="relative flex items-center justify-center">
      {isEnding && (
        <div
          className="absolute w-24 h-24 rounded-full animate-pulse-ring"
          style={{ backgroundColor: color, opacity: 0.15 }}
        />
      )}
      <svg
        width="96"
        height="96"
        viewBox="0 0 96 96"
        className={secondsLeft === 0 ? "animate-timer-end" : ""}
      >
        <circle cx="48" cy="48" r="40" fill="none" stroke="#3c3f41" strokeWidth="6" />
        <circle
          cx="48"
          cy="48"
          r="40"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
        />
        <text
          x="48"
          y="53"
          textAnchor="middle"
          fill="white"
          fontSize="22"
          fontWeight="bold"
          fontFamily="Google Sans, Roboto, Arial, sans-serif"
        >
          {secondsLeft}
        </text>
      </svg>
    </div>
  )
}

function ScoreSide({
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
    <div className="flex flex-col items-center gap-2 min-w-[80px]">
      <p className="text-meet-text font-semibold text-xs text-center leading-tight max-w-[80px] truncate">
        {team.name}
      </p>
      <p className={`text-3xl font-bold text-meet-blue ${bumped ? "animate-score-bump" : ""}`}>
        {team.score}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => adjust(-1)}
          className="w-7 h-7 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-red active:scale-90 transition-all text-sm font-bold"
        >
          −
        </button>
        <button
          onClick={() => adjust(1)}
          className="w-7 h-7 rounded-full bg-meet-surface hover:bg-meet-hover text-meet-muted hover:text-meet-green active:scale-90 transition-all text-sm font-bold"
        >
          +
        </button>
      </div>
    </div>
  )
}

const WORD_ANIMS = [
  "animate-word-enter",
  "animate-word-enter-2",
  "animate-word-enter-3"
] as const

export default function PlayingPhase({ state, dispatch }: Props) {
  const isGuessing = state.phase === "guessing"
  const [wordKey, setWordKey] = useState(0)
  const [markedWords, setMarkedWords] = useState<Set<number>>(new Set())
  const prevPhaseRef = useRef<string>(state.phase)

  useTimer(state.timerRunning, () => dispatch({ type: "TICK" }))

  // Sound at 30s and 10s milestones
  useEffect(() => {
    if (!state.timerRunning) return
    if (state.secondsLeft === 30) playSound("warning30")
    if (state.secondsLeft === 10) playSound("warning10")
  }, [state.secondsLeft, state.timerRunning])

  // End sound when transitioning playing → guessing
  useEffect(() => {
    if (state.phase === "guessing" && prevPhaseRef.current === "playing") {
      playSound("end")
    }
    prevPhaseRef.current = state.phase
  }, [state.phase])

  const toggleWord = (idx: number) => {
    setMarkedWords((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const handleStartTimer = () => {
    initAudio() // unlock AudioContext on user gesture
    dispatch({ type: "START_TIMER" })
  }

  const handleFinishEarly = () => {
    dispatch({ type: "FINISH_EARLY" })
  }

  const handleNewRound = () => {
    setWordKey((k) => k + 1)
    setMarkedWords(new Set())
    dispatch({ type: "NEW_ROUND", words: pickNouns(3) })
  }

  return (
    <div className="flex flex-col gap-3 w-full animate-slide-up">
      {/* Main row: score | clickable words | score */}
      <div className="flex items-center justify-between gap-3 w-full">
        <ScoreSide team={state.team1} teamNum={1} dispatch={dispatch} />

        <div key={wordKey} className="flex gap-2 flex-1 justify-center flex-wrap">
          {state.currentWords.map((word, i) => {
            const marked = markedWords.has(i)
            return (
              <button
                key={word}
                onClick={() => toggleWord(i)}
                className={`
                  ${WORD_ANIMS[i]}
                  border rounded-full px-3 py-2.5 font-semibold text-sm text-center min-w-[80px]
                  transition-all active:scale-95 select-none
                  ${
                    marked
                      ? "bg-meet-green/15 border-meet-green/50 text-meet-green/60 line-through"
                      : "bg-meet-surface border-meet-border text-meet-text hover:border-meet-blue"
                  }
                `}
              >
                {word}
              </button>
            )
          })}
        </div>

        <ScoreSide team={state.team2} teamNum={2} dispatch={dispatch} />
      </div>

      {/* Bottom controls */}
      <div className="flex flex-col items-center gap-2">
        {/* Pre-timer: start button */}
        {!state.timerRunning && !isGuessing && (
          <button
            onClick={handleStartTimer}
            className="bg-[#333537] text-meet-text font-medium px-6 h-12 rounded-full text-sm hover:bg-meet-hover active:scale-95 transition-all border border-white/10"
          >
            ▶&nbsp; Старт таймера
          </button>
        )}

        {/* Timer running: circular timer + early finish */}
        {state.timerRunning && (
          <div className="flex flex-col items-center gap-2">
            <CircularTimer secondsLeft={state.secondsLeft} running={state.timerRunning} />
            <button
              onClick={handleFinishEarly}
              className="bg-meet-surface border border-meet-border hover:border-meet-red text-meet-muted hover:text-meet-red font-medium px-5 h-10 rounded-full text-sm active:scale-95 transition-all"
            >
              Закінчити раніше
            </button>
          </div>
        )}

        {/* Guessing: end message + new round */}
        {isGuessing && (
          <div className="flex flex-col items-center gap-2 animate-fade-in">
            <p className="text-meet-red font-semibold text-sm">Час вийшов!</p>
            <button
              onClick={handleNewRound}
              className="bg-[#333537] text-meet-text font-bold px-8 h-12 rounded-full text-sm hover:bg-meet-hover active:scale-95 transition-all border border-white/10"
            >
              Новий раунд
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

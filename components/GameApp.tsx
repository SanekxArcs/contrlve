import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { usePersistentGameState } from "~hooks/usePersistentGameState"
import { loadCustomContent } from "~lib/customContent"
import { loadSettings } from "~lib/settings"
import GameTriggerButton from "~components/GameTriggerButton"
import GamePanel from "~components/GamePanel"

interface Props {
  panelRoot: HTMLElement
}

export default function GameApp({ panelRoot }: Props) {
  const [state, dispatch] = usePersistentGameState()
  const [minimized, setMinimized] = useState(true)
  const [enabled, setEnabled] = useState(true)
  const [timerDuration, setTimerDuration] = useState(60)

  const handleTriggerClick = () => {
    if (state.phase === "idle") {
      dispatch({ type: "OPEN", timerDuration })
      setMinimized(false)
    } else {
      setMinimized((m) => !m)
    }
  }

  useEffect(() => {
    loadCustomContent()
    loadSettings().then((s) => { setEnabled(s.enabled); setTimerDuration(s.timerDuration) })
    const onStorageChange = (changes: Record<string, { newValue?: unknown }>) => {
      const s = (changes["contrlve_settings"]?.newValue ?? null) as { enabled: boolean; timerDuration: number } | null
      if (s) { setEnabled(s.enabled); setTimerDuration(s.timerDuration) }
    }
    chrome.storage.onChanged.addListener(onStorageChange)
    return () => chrome.storage.onChanged.removeListener(onStorageChange)
  }, [])

  useEffect(() => {
    if (state.phase === "idle") setMinimized(true)
  }, [state.phase])

  if (!enabled) return null

  return (
    <>
      <GameTriggerButton
        onClick={handleTriggerClick}
        isActive={state.phase !== "idle" && minimized}
      />
      {createPortal(
        <GamePanel
          state={state}
          dispatch={dispatch}
          minimized={minimized}
          onMinimize={() => setMinimized(true)}
        />,
        panelRoot
      )}
    </>
  )
}

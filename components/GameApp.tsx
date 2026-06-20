import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { usePersistentGameState } from "~hooks/usePersistentGameState"
import { loadCustomContent } from "~lib/customContent"
import GameTriggerButton from "~components/GameTriggerButton"
import GamePanel from "~components/GamePanel"

interface Props {
  panelRoot: HTMLElement
}

export default function GameApp({ panelRoot }: Props) {
  const [state, dispatch] = usePersistentGameState()
  const [minimized, setMinimized] = useState(true)

  const handleTriggerClick = () => {
    if (state.phase === "idle") {
      dispatch({ type: "OPEN" })
      setMinimized(false)
    } else {
      setMinimized((m) => !m)
    }
  }

  useEffect(() => {
    loadCustomContent()
  }, [])

  useEffect(() => {
    if (state.phase === "idle") setMinimized(true)
  }, [state.phase])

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

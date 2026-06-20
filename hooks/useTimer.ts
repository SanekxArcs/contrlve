import { useEffect, useRef } from "react"

export function useTimer(running: boolean, onTick: () => void) {
  const onTickRef = useRef(onTick)
  onTickRef.current = onTick

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => onTickRef.current(), 1000)
    return () => clearInterval(id)
  }, [running])
}

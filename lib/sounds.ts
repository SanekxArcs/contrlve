let audioCtx: AudioContext | null = null

export function initAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    } catch {
      return
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {})
  }
}

function tone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.25,
  type: OscillatorType = "sine"
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.frequency.value = freq
  osc.type = type
  gain.gain.setValueAtTime(volume, ctx.currentTime + startOffset)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration)
  osc.start(ctx.currentTime + startOffset)
  osc.stop(ctx.currentTime + startOffset + duration + 0.05)
}

export function playSound(event: "warning30" | "warning10" | "end") {
  if (!audioCtx) return
  const ctx = audioCtx

  switch (event) {
    // Single soft ding at 440 Hz — gentle half-time reminder
    case "warning30":
      tone(ctx, 440, 0, 0.4)
      break

    // Two quick high pings — urgency approaching
    case "warning10":
      tone(ctx, 880, 0, 0.15, 0.3)
      tone(ctx, 880, 0.22, 0.15, 0.3)
      break

    // Three descending tones — game over fanfare
    case "end":
      tone(ctx, 880, 0, 0.18, 0.35)
      tone(ctx, 660, 0.22, 0.18, 0.35)
      tone(ctx, 440, 0.44, 0.3, 0.35)
      break
  }
}

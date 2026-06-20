import React from "react"

interface Props {
  onClick: () => void
  isActive?: boolean
}

export default function GameTriggerButton({ onClick, isActive }: Props) {
  return (
    <button
      id="contrlve-btn"
      onClick={onClick}
      title="КОНТРЛВЕ"
      aria-label="КОНТРЛВЕ"
      className="relative inline-flex items-center gap-1.5 px-3 py-1.5 h-12 rounded-full bg-[#333537] hover:bg-white/10 text-white text-xs font-medium transition-all active:scale-95 border border-white/20 hover:border-white/40"
      style={{ fontFamily: "Google Sans, Roboto, Arial, sans-serif" }}
    >
      {isActive && (
        <span className="absolute top-1 right-1 w-2 h-2 bg-[#81c995] rounded-full animate-pulse" />
      )}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5S14.67 12 15.5 12s1.5.67 1.5 1.5S16.33 15 15.5 15zm3-3c-.83 0-1.5-.67-1.5-1.5S17.67 9 18.5 9s1.5.67 1.5 1.5S19.33 12 18.5 12z" />
      </svg>
      <span>КОНТРЛВЕ</span>
    </button>
  )
}

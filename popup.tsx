import { useState, useEffect } from "react"
import "./style.css"
import { loadSettings, saveSettings } from "~lib/settings"

const TIMER_OPTIONS = [
  { value: 30, label: "30с" },
  { value: 60, label: "60с" },
  { value: 90, label: "90с" },
  { value: 120, label: "2хв" }
]

function IndexPopup() {
  const [enabled, setEnabled] = useState(true)
  const [timerDuration, setTimerDuration] = useState(60)

  useEffect(() => {
    loadSettings().then((s) => {
      setEnabled(s.enabled)
      setTimerDuration(s.timerDuration)
    })
  }, [])

  const updateEnabled = (val: boolean) => {
    setEnabled(val)
    saveSettings({ enabled: val, timerDuration })
  }

  const updateTimer = (val: number) => {
    setTimerDuration(val)
    saveSettings({ enabled, timerDuration: val })
  }

  return (
    <div className="w-72 bg-meet-dark text-meet-text" style={{ fontFamily: "Google Sans, Roboto, Arial, sans-serif" }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-3 text-center border-b border-white/10">
        <h1 className="text-lg font-bold tracking-wider">КОНТРЛВЕ</h1>
        <p className="text-xs text-meet-muted mt-1">Командна гра слів для Google Meet</p>
      </div>

      {/* Settings */}
      <div className="px-5 py-4 border-b border-white/10 space-y-4">
        {/* Enable toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-meet-text">Увімкнути гру в Meet</p>
            <p className="text-[11px] text-meet-muted mt-0.5">Показувати кнопку у дзвінку</p>
          </div>
          <button
            onClick={() => updateEnabled(!enabled)}
            className={`relative w-10 h-6 rounded-full transition-all duration-200 ${
              enabled ? "bg-meet-blue" : "bg-meet-surface border border-white/20"
            }`}
            aria-label={enabled ? "Вимкнути" : "Увімкнути"}
          >
            <span
              className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${
                enabled ? "left-5" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Timer duration */}
        <div>
          <p className="text-xs font-medium text-meet-text mb-2">Час на раунд</p>
          <div className="flex gap-1.5">
            {TIMER_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => updateTimer(value)}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 ${
                  timerDuration === value
                    ? "bg-[#f5e642] text-black"
                    : "bg-meet-surface border border-white/10 text-meet-muted hover:text-meet-text"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>


      {/* How to use */}
      <div className="px-5 py-4 text-center">
        <p className="text-xs text-meet-muted leading-relaxed">
          Приєднайтесь до{" "}
          <span className="text-meet-text font-medium">Google Meet</span> та натисніть кнопку{" "}
          <span className="text-meet-blue font-medium">КОНТРЛВЕ</span> у панелі керування
        </p>
      </div>

      {/* Content editor link */}
      <div className="px-5 pb-4 flex justify-center border-t border-white/10 pt-4">
        <button
          onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL("tabs/content-editor.html") })}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-meet-surface border border-white/10 text-meet-muted hover:text-meet-text text-xs font-medium transition-all active:scale-95"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
          Редагувати контент
        </button>
      </div>
    </div>
  )
}

export default IndexPopup

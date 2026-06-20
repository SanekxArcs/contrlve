import React, { useState } from "react"
import "./style.css"

type Lang = "ua" | "en" | "ru"

const MESSAGES: Record<Lang, { text: string; sub?: string; link?: { label: string; href: string } }> = {
  ua: { text: "Молодець!" },
  en: { text: "ні ні ні!", sub: "Тут тільки державною" },
  ru: {
    text: "Слава Україні!",
    sub: "Задонать на збір 💙💛",
    link: { label: "Задонать →", href: "https://savelife.in.ua/donate/" }
  }
}

const LANG_BUTTONS: { id: Lang; label: string }[] = [
  { id: "ua", label: "UA" },
  { id: "en", label: "EN" },
  { id: "ru", label: "RU" }
]

function IndexPopup() {
  const [lang, setLang] = useState<Lang>("ua")
  const msg = MESSAGES[lang]

  return (
    <div className="w-72 bg-meet-dark text-meet-text" style={{ fontFamily: "Google Sans, Roboto, Arial, sans-serif" }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-3 text-center border-b border-white/10">
        <h1 className="text-lg font-bold tracking-wider">КОНТРЛВЕ</h1>
        <p className="text-xs text-meet-muted mt-1">Командна гра слів для Google Meet</p>
      </div>

      {/* Language switcher easter egg */}
      <div className="px-5 py-4 border-b border-white/10">
        <p className="text-xs text-meet-muted text-center mb-2.5">Мова інтерфейсу</p>
        <div className="flex justify-center gap-1.5">
          {LANG_BUTTONS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setLang(id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all active:scale-95 ${
                lang === id
                  ? "bg-meet-blue text-black"
                  : "bg-meet-surface border border-white/10 text-meet-muted hover:text-meet-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 min-h-[48px] flex flex-col items-center justify-center gap-1 text-center animate-fade-in" key={lang}>
          <p className="text-sm font-semibold text-meet-text">{msg.text}</p>
          {msg.sub && <p className="text-xs text-meet-muted leading-snug max-w-[200px]">{msg.sub}</p>}
          {msg.link && (
            <a
              href={msg.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block px-4 py-1.5 rounded-full bg-[#f5e642] text-black text-xs font-bold hover:brightness-110 transition-all"
            >
              {msg.link.label}
            </a>
          )}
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

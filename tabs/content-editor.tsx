import React, { useState, useEffect, useRef, useMemo } from "react"
import "~style.css"
import { GAME_TYPES } from "~data/gameTypes"
import { THEMES } from "~data/themes"
import { NOUNS } from "~data/nouns"
import { loadCustomContent, saveCustomContent } from "~lib/customContent"
import type { CustomContent } from "~lib/customContent"

type Tab = "words" | "themes"

function parseWords(input: string): string[] {
  return input
    .split(/[\n,，、]/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length > 1 && w.length <= 30 && /^[а-яёіїєґa-z'ʼ-]+$/i.test(w))
}

function IconDownload() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
}
function IconUpload() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" /></svg>
}
function IconClose() {
  return <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></svg>
}
function IconRestore() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" /></svg>
}
function IconSearch() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" /></svg>
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full shadow-xl animate-fade-in"
      style={{ background: "#3c3f41", border: "1px solid rgba(255,255,255,0.12)" }}>
      <span className="text-sm text-[#e8eaed] font-medium">{message}</span>
    </div>
  )
}

function SectionLabel({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <div className="flex items-center justify-between py-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#9aa0a6" }}>{children}</p>
      {count !== undefined && <p className="text-[11px]" style={{ color: "#5f6368" }}>{count}</p>}
    </div>
  )
}

function ActionBtn({ onClick, danger, label, children }: {
  onClick: () => void; danger?: boolean; label: string; children: React.ReactNode
}) {
  return (
    <button onClick={onClick}
      className="w-4 h-4 rounded-full flex items-center justify-center transition-all opacity-40 group-hover:opacity-100"
      style={{ color: "#9aa0a6" }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = danger ? "#f28b82" : "#81c995"
        el.style.background = danger ? "rgba(242,139,130,0.15)" : "rgba(129,201,149,0.15)"
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = "#9aa0a6"; el.style.background = "transparent"
      }}
      aria-label={label}>
      {children}
    </button>
  )
}

function WordPill({ word, kind, onRemove, onHide, onRestore }: {
  word: string; kind: "custom" | "builtin" | "hidden"
  onRemove?: () => void; onHide?: () => void; onRestore?: () => void
}) {
  const isHidden = kind === "hidden"
  return (
    <span className="group inline-flex items-center gap-1.5 px-2 py-1.5 rounded-full text-sm transition-all"
      style={{
        background: isHidden ? "rgba(95,99,104,0.15)" : "#2d2e30",
        border: "1px solid " + (isHidden ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.08)"),
        color: isHidden ? "#5f6368" : "#e8eaed",
        textDecoration: isHidden ? "line-through" : "none"
      }}>
      {word}
      {kind === "custom" && <ActionBtn onClick={onRemove!} danger label={"Видалити " + word}><IconClose /></ActionBtn>}
      {kind === "builtin" && <ActionBtn onClick={onHide!} danger label={"Сховати " + word}><IconClose /></ActionBtn>}
      {kind === "hidden" && <ActionBtn onClick={onRestore!} label={"Відновити " + word}><IconRestore /></ActionBtn>}
    </span>
  )
}

function ThemeRow({ theme, kind, onRemove, onHide, onRestore }: {
  theme: string; kind: "custom" | "builtin" | "hidden"
  onRemove?: () => void; onHide?: () => void; onRestore?: () => void
}) {
  const isHidden = kind === "hidden"
  return (
    <div className="group flex items-center justify-between px-4 py-2 gap-2 rounded-xl transition-all"
      style={{
        background: isHidden ? "rgba(32,33,36,0.5)" : "#2d2e30",
        border: "1px solid " + (isHidden ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)"),
        color: isHidden ? "#5f6368" : "#e8eaed"
      }}>
      <span className="text-sm" style={{ textDecoration: isHidden ? "line-through" : "none" }}>{theme}</span>
      <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all">
        {kind === "custom" && (
          <button onClick={onRemove} className="p-1 rounded-full text-[#9aa0a6] hover:text-[#f28b82] hover:bg-[rgba(242,139,130,0.15)] transition-all"><IconClose /></button>
        )}
        {kind === "builtin" && (
          <button onClick={onHide} className="p-1 rounded-full text-[#9aa0a6] hover:text-[#f28b82] hover:bg-[rgba(242,139,130,0.15)] transition-all"><IconClose /></button>
        )}
        {kind === "hidden" && (
          <button onClick={onRestore} className="p-1 rounded-full text-[#9aa0a6] hover:text-[#81c995] hover:bg-[rgba(129,201,149,0.15)] transition-all"><IconRestore /></button>
        )}
      </div>
    </div>
  )
}

export default function ContentEditor() {
  const [tab, setTab] = useState<Tab>("words")
  const [content, setContent] = useState<CustomContent>({ words: [], themes: {}, hiddenWords: [], hiddenThemes: {} })
  const [loaded, setLoaded] = useState(false)
  const [wordInput, setWordInput] = useState("")
  const [wordSearch, setWordSearch] = useState("")
  const [themeInput, setThemeInput] = useState("")
  const [selectedTypeId, setSelectedTypeId] = useState("monolog")
  const [showHiddenThemes, setShowHiddenThemes] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    document.documentElement.style.backgroundColor = "#202124"
    document.body.style.backgroundColor = "#202124"
    document.body.style.margin = "0"
    loadCustomContent().then((c) => { setContent(c); setLoaded(true) })
  }, [])

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(msg)
    toastTimerRef.current = setTimeout(() => setToast(null), 2500)
  }

  const persist = async (next: CustomContent) => { setContent(next); await saveCustomContent(next) }

  const addWords = () => {
    const parsed = parseWords(wordInput)
    if (!parsed.length) { showToast("Слова не розпізнано — перевір формат"); return }
    const customSet = new Set(content.words)
    const builtInSet = new Set(NOUNS)
    const toRestore: string[] = []
    const toAdd: string[] = []
    let skipped = 0
    for (const w of parsed) {
      if (customSet.has(w)) { skipped++; continue }
      if (builtInSet.has(w)) { hiddenWordSet.has(w) ? toRestore.push(w) : skipped++ }
      else toAdd.push(w)
    }
    if (!toRestore.length && !toAdd.length) { showToast("Всі ці слова вже є у словнику (" + skipped + " пропущено)"); return }
    const next: CustomContent = {
      ...content,
      words: [...content.words, ...toAdd],
      hiddenWords: content.hiddenWords.filter((w) => !toRestore.includes(w))
    }
    persist(next)
    setWordInput("")
    const parts: string[] = []
    if (toAdd.length) parts.push("Додано " + toAdd.length)
    if (toRestore.length) parts.push("відновлено " + toRestore.length)
    if (skipped) parts.push(skipped + " вже є")
    showToast(parts.join(" · "))
  }

  const removeCustomWord = (word: string) =>
    persist({ ...content, words: content.words.filter((w) => w !== word) })
  const hideBuiltInWord = (word: string) =>
    persist({ ...content, hiddenWords: [...content.hiddenWords, word] })
  const restoreWord = (word: string) =>
    persist({ ...content, hiddenWords: content.hiddenWords.filter((w) => w !== word) })

  const addTheme = () => {
    const theme = themeInput.trim(); if (!theme) return
    const existing = [...(THEMES[selectedTypeId] ?? []), ...(content.themes[selectedTypeId] ?? [])]
    if (existing.includes(theme)) { showToast("Така тема вже є"); return }
    persist({ ...content, themes: { ...content.themes, [selectedTypeId]: [...(content.themes[selectedTypeId] ?? []), theme] } })
    setThemeInput(""); showToast("Тему додано")
  }
  const removeCustomTheme = (typeId: string, theme: string) =>
    persist({ ...content, themes: { ...content.themes, [typeId]: (content.themes[typeId] ?? []).filter((t) => t !== theme) } })
  const hideBuiltInTheme = (typeId: string, theme: string) =>
    persist({ ...content, hiddenThemes: { ...content.hiddenThemes, [typeId]: [...(content.hiddenThemes[typeId] ?? []), theme] } })
  const restoreTheme = (typeId: string, theme: string) =>
    persist({ ...content, hiddenThemes: { ...content.hiddenThemes, [typeId]: (content.hiddenThemes[typeId] ?? []).filter((t) => t !== theme) } })

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ version: 2, ...content }, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = url; a.download = "contrlve-content.json"; a.click()
    URL.revokeObjectURL(url); showToast("Файл завантажено")
  }

  const importJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        if (!data.version) throw new Error()
        const merged: CustomContent = {
          words: [...new Set([...content.words, ...(Array.isArray(data.words) ? data.words : [])])],
          themes: { ...content.themes },
          hiddenWords: [...new Set([...content.hiddenWords, ...(Array.isArray(data.hiddenWords) ? data.hiddenWords : [])])],
          hiddenThemes: { ...content.hiddenThemes }
        }
        for (const [k, v] of Object.entries(data.themes ?? {}))
          if (Array.isArray(v)) merged.themes[k] = [...new Set([...(merged.themes[k] ?? []), ...(v as string[])])]
        for (const [k, v] of Object.entries(data.hiddenThemes ?? {}))
          if (Array.isArray(v)) merged.hiddenThemes[k] = [...new Set([...(merged.hiddenThemes[k] ?? []), ...(v as string[])])]
        persist(merged); showToast("Контент імпортовано")
      } catch { showToast("Помилка: невалідний файл") }
    }
    reader.readAsText(file); e.target.value = ""
  }

  const hiddenWordSet = useMemo(() => new Set(content.hiddenWords), [content.hiddenWords])

  const searchResults = useMemo(() => {
    const q = wordSearch.trim().toLowerCase()
    if (!q) return null
    type Item = { word: string; kind: "custom" | "builtin" | "hidden" }
    const results: Item[] = []
    for (const w of content.words) if (w.includes(q)) results.push({ word: w, kind: "custom" })
    const customSet = new Set(content.words)
    for (const w of NOUNS)
      if (!customSet.has(w) && w.includes(q))
        results.push({ word: w, kind: hiddenWordSet.has(w) ? "hidden" : "builtin" })
    return results
  }, [wordSearch, content.words, hiddenWordSet])

  const customThemesForType = content.themes[selectedTypeId] ?? []
  const hiddenThemesForType = content.hiddenThemes[selectedTypeId] ?? []
  const hiddenThemeSet = new Set(hiddenThemesForType)
  const visibleBuiltInThemes = (THEMES[selectedTypeId] ?? []).filter((t) => !hiddenThemeSet.has(t))
  const selectedTypeName = GAME_TYPES.find((t) => t.id === selectedTypeId)?.name ?? ""
  const totalCustomThemes = Object.values(content.themes).flat().length
  const activeWordsTotal = NOUNS.filter((w) => !hiddenWordSet.has(w)).length + content.words.length

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "#202124", fontFamily: "Google Sans, Roboto, Arial, sans-serif" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#8ab4f8] border-t-transparent animate-spin" />
          <p className="text-[#9aa0a6] text-sm">Завантаження…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen"
      style={{ background: "#202124", color: "#e8eaed", fontFamily: "Google Sans, Roboto, Arial, sans-serif" }}>
      {toast && <Toast message={toast} />}

      <header className="sticky top-0 z-40 border-b"
        style={{ background: "rgba(32,33,36,0.92)", backdropFilter: "blur(12px)", borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-[#2d2e30] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#8ab4f8">
                <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5S14.67 12 15.5 12s1.5.67 1.5 1.5S16.33 15 15.5 15zm3-3c-.83 0-1.5-.67-1.5-1.5S17.67 9 18.5 9s1.5.67 1.5 1.5S19.33 12 18.5 12z" />
              </svg>
            </div>
            <div className="leading-none">
              <p className="text-[13px] font-bold tracking-wider">КОНТРЛВЕ</p>
              <p className="text-[11px] mt-0.5" style={{ color: "#9aa0a6" }}>Редактор контенту</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all active:scale-95 hover:text-[#e8eaed]"
              style={{ background: "#2d2e30", border: "1px solid rgba(255,255,255,0.1)", color: "#9aa0a6" }}>
              <IconUpload /> Імпорт
            </button>
            <button onClick={exportJSON}
              className="flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all active:scale-95"
              style={{ background: "#8ab4f8", color: "#000" }}>
              <IconDownload /> Експорт
            </button>
            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={importJSON} />
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-4 flex flex-col gap-4">
        <div className="flex gap-0.5 p-1 rounded-full mb-8 w-fit" style={{ background: "#2d2e30" }}>
          {([
            { id: "words" as Tab, label: "Слова", badge: content.hiddenWords.length + content.words.length },
            { id: "themes" as Tab, label: "Теми", badge: totalCustomThemes + Object.values(content.hiddenThemes).flat().length }
          ]).map(({ id, label, badge }) => (
            <button key={id} onClick={() => setTab(id)}
              className="relative px-5 py-2 rounded-full text-sm font-medium transition-all"
              style={tab === id ? { background: "#3c3f41", color: "#e8eaed" } : { color: "#9aa0a6" }}>
              {label}
              {badge > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold"
                  style={{ background: tab === id ? "#8ab4f8" : "#3c3f41", color: tab === id ? "#000" : "#9aa0a6" }}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* WORDS */}
        {tab === "words" && (
          <div className="flex flex-col gap-6">
            <div className="rounded-3xl !overflow-hidden" style={{ background: "#2d2e30", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="px-5 pt-5 pb-4">
                <p className="text-sm font-semibold mb-0.5">Додати слова</p>
                <p className="text-xs mb-4" style={{ color: "#9aa0a6" }}>Кожне з нового рядка або через кому</p>
                <textarea value={wordInput} onChange={(e) => setWordInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) addWords() }}
                  placeholder={"яблуко\nстіл\nкішка\n\nабо: яблуко, стіл, кішка"} rows={6}
                  className="w-full rounded-xl px-4 py-3 text-sm resize-none transition-colors focus:outline-none"
                  style={{ background: "#202124", border: "1px solid rgba(255,255,255,0.1)", color: "#e8eaed", lineHeight: "1.6" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(138,180,248,0.5)" }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)" }} />
              </div>
              <div className="flex items-center justify-between px-5 py-4"
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <p className="text-[11px]" style={{ color: "#5f6368" }}>Тільки літери, апостроф, дефіс · Ctrl+Enter</p>
                <button onClick={addWords} disabled={!wordInput.trim()}
                  className="h-8 px-4 rounded-full text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
                  style={{ background: "#8ab4f8", color: "#000" }}>Додати</button>
              </div>
            </div>

            <div>
              <SectionLabel count={activeWordsTotal}>Всі слова в грі</SectionLabel>
              <div className="relative mb-4">
                <input type="text" value={wordSearch} onChange={(e) => setWordSearch(e.target.value)}
                  placeholder="Знайти та видалити слово..."
                  className="w-full px-3 py-2.5 rounded-full text-sm transition-colors focus:outline-none"
                  style={{ background: "#2d2e30", border: "1px solid rgba(255,255,255,0.08)", color: "#e8eaed" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(138,180,248,0.4)" }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)" }} />
                {wordSearch && (
                  <button onClick={() => setWordSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] hover:text-[#e8eaed] transition-colors">
                    <IconClose />
                  </button>
                )}
              </div>

              {searchResults !== null ? (
                searchResults.length === 0 ? (
                  <p className="text-center py-8 text-sm" style={{ color: "#5f6368" }}>Нічого не знайдено</p>
                ) : (
                  <div>
                    <p className="text-[11px] mb-3" style={{ color: "#5f6368" }}>
                      {searchResults.length} збігів · ✕ прибирає слово з гри
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {searchResults.map(({ word, kind }) => (
                        <WordPill key={word} word={word} kind={kind}
                          onRemove={() => removeCustomWord(word)}
                          onHide={() => hideBuiltInWord(word)}
                          onRestore={() => restoreWord(word)} />
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <div>
                  {content.words.length > 0 && (
                    <div className="mb-5">
                      <p className="text-[11px] mb-2.5" style={{ color: "#5f6368" }}>Ваші слова · {content.words.length}</p>
                      <div className="flex flex-wrap gap-2">
                        {content.words.map((word) => (
                          <WordPill key={word} word={word} kind="custom" onRemove={() => removeCustomWord(word)} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] mb-2.5" style={{ color: "#5f6368" }}>
                      Вбудовані слова · {NOUNS.filter((w) => !hiddenWordSet.has(w)).length}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {NOUNS.map((word) => (
                        <WordPill key={word} word={word}
                          kind={hiddenWordSet.has(word) ? "hidden" : "builtin"}
                          onHide={() => hideBuiltInWord(word)}
                          onRestore={() => restoreWord(word)} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* hidden words are shown inline within the built-in list above */}

            <div className="flex items-center justify-between px-4 py-3 h-12 rounded-full text-xs"
              style={{ background: "#2d2e30", color: "#5f6368" }}>
              <span>Вбудованих: <span style={{ color: "#9aa0a6" }}>{NOUNS.length}</span></span>
              <span style={{ color: "rgba(255,255,255,0.1)" }}>·</span>
              <span>Ваших: <span style={{ color: "#9aa0a6" }}>{content.words.length}</span></span>
              <span style={{ color: "rgba(255,255,255,0.1)" }}>·</span>
              <span>У грі: <span style={{ color: "#8ab4f8", fontWeight: 600 }}>{activeWordsTotal}</span></span>
            </div>
          </div>
        )}

        {/* THEMES */}
        {tab === "themes" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 pb-4">
              {GAME_TYPES.map((type) => {
                const badge = (content.themes[type.id] ?? []).length + (content.hiddenThemes[type.id] ?? []).length
                const active = selectedTypeId === type.id
                return (
                  <button key={type.id} onClick={() => { setSelectedTypeId(type.id); setShowHiddenThemes(false) }}
                    className="relative px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all active:scale-95"
                    style={active ? { background: "#f5e642", color: "#000" } : { background: "#2d2e30", border: "1px solid rgba(255,255,255,0.1)", color: "#9aa0a6" }}>
                    {type.name}
                    {badge > 0 && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px]"
                        style={active ? { background: "rgba(0,0,0,0.2)", color: "#000" } : { background: "#3c3f41", color: "#e8eaed" }}>
                        {badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="rounded-2xl overflow-hidden" style={{ background: "#2d2e30", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="px-5 pt-5 pb-4">
                <p className="text-sm font-semibold mb-0.5">
                  Нова тема · <span style={{ color: "#f5e642" }}>{selectedTypeName}</span>
                </p>
                <p className="text-xs mb-4" style={{ color: "#9aa0a6" }}>Підказка для гравця при натисканні 🎲</p>
                <input type="text" value={themeInput} onChange={(e) => setThemeInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTheme()}
                  placeholder="Ти прокинувся і виявив що ти кіт"
                  className="w-full rounded-xl px-4 py-2.5 text-sm transition-colors focus:outline-none"
                  style={{ background: "#202124", border: "1px solid rgba(255,255,255,0.1)", color: "#e8eaed" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(138,180,248,0.5)" }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)" }} />
              </div>
              <div className="flex justify-end px-5 py-4"
                style={{  borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <button onClick={addTheme} disabled={!themeInput.trim()}
                  className="h-8 px-4 rounded-full text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
                  style={{ background: "#8ab4f8", color: "#000" }}>
                  Додати тему
                </button>
              </div>
            </div>

            {customThemesForType.length > 0 && (
              <div>
                <SectionLabel count={customThemesForType.length}>Ваші теми</SectionLabel>
                <div className="flex flex-col gap-2 mb-4">
                  {customThemesForType.map((theme) => (
                    <ThemeRow key={theme} theme={theme} kind="custom"
                      onRemove={() => removeCustomTheme(selectedTypeId, theme)} />
                  ))}
                </div>
              </div>
            )}

            {visibleBuiltInThemes.length > 0 && (
              <div>
                <SectionLabel count={visibleBuiltInThemes.length}>Вбудовані теми</SectionLabel>
                <div className="flex flex-col gap-2 mb-4">
                  {visibleBuiltInThemes.map((theme) => (
                    <ThemeRow key={theme} theme={theme} kind="builtin"
                      onHide={() => hideBuiltInTheme(selectedTypeId, theme)} />
                  ))}
                </div>
              </div>
            )}

            {hiddenThemesForType.length > 0 && (
              <div>
                <button onClick={() => setShowHiddenThemes((v) => !v)} className="flex items-center gap-2 mb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#f28b82" }}>Приховані теми</p>
                  <span className="text-[11px]" style={{ color: "#5f6368" }}>· {hiddenThemesForType.length}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#5f6368"
                    style={{ transform: showHiddenThemes ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                    <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
                  </svg>
                </button>
                {showHiddenThemes && (
                  <div className="space-y-2">
                    {hiddenThemesForType.map((theme) => (
                      <ThemeRow key={theme} theme={theme} kind="hidden"
                        onRestore={() => restoreTheme(selectedTypeId, theme)} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 rounded-full flex items-center h-12 px-4 py-3 text-xs leading-relaxed"
          style={{ background: "#2d2e30", color: "#5f6368", border: "1px solid rgba(255,255,255,0.04)" }}>
          <span style={{ color: "#9aa0a6", fontWeight: 600 }}>Формат JSON v2:</span>{" "}
          {"{ version: 2, words: [], themes: {}, hiddenWords: [], hiddenThemes: {} }"}{" · "}Імпорт об'єднує без дублів
        </div>
      </main>
    </div>
  )
}

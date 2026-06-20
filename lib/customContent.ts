export interface CustomContent {
  words: string[]
  themes: Record<string, string[]>
  hiddenWords: string[]
  hiddenThemes: Record<string, string[]>
}

const WORDS_KEY = "contrlve_custom_words"
const THEMES_KEY = "contrlve_custom_themes"
const HIDDEN_WORDS_KEY = "contrlve_hidden_words"
const HIDDEN_THEMES_KEY = "contrlve_hidden_themes"

const ALL_KEYS = [WORDS_KEY, THEMES_KEY, HIDDEN_WORDS_KEY, HIDDEN_THEMES_KEY]

const EMPTY: CustomContent = { words: [], themes: {}, hiddenWords: [], hiddenThemes: {} }

let cache: CustomContent = { ...EMPTY }

export function getCustomContent(): CustomContent {
  return cache
}

export function loadCustomContent(): Promise<CustomContent> {
  return new Promise((resolve) => {
    chrome.storage.local.get(ALL_KEYS, (result) => {
      cache = {
        words: Array.isArray(result[WORDS_KEY]) ? result[WORDS_KEY] : [],
        themes: result[THEMES_KEY] && typeof result[THEMES_KEY] === "object" ? result[THEMES_KEY] : {},
        hiddenWords: Array.isArray(result[HIDDEN_WORDS_KEY]) ? result[HIDDEN_WORDS_KEY] : [],
        hiddenThemes: result[HIDDEN_THEMES_KEY] && typeof result[HIDDEN_THEMES_KEY] === "object" ? result[HIDDEN_THEMES_KEY] : {}
      }
      resolve(cache)
    })
  })
}

export function saveCustomContent(content: CustomContent): Promise<void> {
  cache = content
  return new Promise((resolve) => {
    chrome.storage.local.set(
      {
        [WORDS_KEY]: content.words,
        [THEMES_KEY]: content.themes,
        [HIDDEN_WORDS_KEY]: content.hiddenWords,
        [HIDDEN_THEMES_KEY]: content.hiddenThemes
      },
      resolve
    )
  })
}

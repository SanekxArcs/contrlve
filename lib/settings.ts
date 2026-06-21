export interface Settings {
  enabled: boolean
  timerDuration: number
}

const KEY = "contrlve_settings"
const DEFAULTS: Settings = { enabled: true, timerDuration: 60 }

export function loadSettings(): Promise<Settings> {
  return new Promise((resolve) => {
    chrome.storage.local.get(KEY, (result) => {
      resolve({ ...DEFAULTS, ...(result[KEY] ?? {}) })
    })
  })
}

export function saveSettings(settings: Settings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [KEY]: settings }, resolve)
  })
}

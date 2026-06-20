import { NOUNS } from "~data/nouns"
import { getCustomContent } from "~lib/customContent"

const usedIndices = new Set<number>()

export function pickNouns(count = 3): string[] {
  const cc = getCustomContent()
  const hidden = new Set(cc.hiddenWords)
  const pool = [...NOUNS, ...cc.words].filter((w) => !hidden.has(w))

  if (usedIndices.size >= Math.floor(pool.length * 0.8)) {
    usedIndices.clear()
  }

  const result: string[] = []
  let attempts = 0

  while (result.length < count && attempts < pool.length * 3) {
    const idx = Math.floor(Math.random() * pool.length)
    if (!usedIndices.has(idx)) {
      usedIndices.add(idx)
      result.push(pool[idx])
    }
    attempts++
  }

  return result
}

export interface Participant {
  id: string
  name: string
  initials: string
  avatarColor: string
}

const AVATAR_COLORS = [
  "#f28b82", "#fbbc04", "#34a853", "#4285f4",
  "#a142f4", "#fa7b17", "#24c1e0", "#e6c9a8",
  "#ff8bcb", "#ccff90"
]

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("")
}

function hashColor(str: string): string {
  let hash = 0
  for (const c of str) hash = (hash * 31 + c.charCodeAt(0)) % AVATAR_COLORS.length
  return AVATAR_COLORS[Math.abs(hash)]
}

function extractNames(elements: NodeListOf<Element> | Element[]): Participant[] {
  const seen = new Set<string>()
  const result: Participant[] = []

  Array.from(elements).forEach((el) => {
    const name = el.textContent?.trim()
    if (!name || name.length < 2 || seen.has(name)) return
    seen.add(name)
    result.push({
      id: name,
      name,
      initials: getInitials(name),
      avatarColor: hashColor(name)
    })
  })

  return result
}

const SELECTORS = [
  // Participant tile name spans
  ".zWGUib",
  // Alternative tile name class
  ".KV1GEc .zWGUib",
  // People panel list items
  '[data-participant-id] [jsname="O0LDr"]',
  // Fallback: any element with data-member-id
  "[data-member-id] .cS4Vcb-pADEnd-S98tgc"
]

export async function detectParticipants(timeoutMs = 4000): Promise<Participant[]> {
  return new Promise((resolve) => {
    const attempt = () => {
      for (const selector of SELECTORS) {
        const els = document.querySelectorAll(selector)
        if (els.length > 0) {
          resolve(extractNames(els))
          return true
        }
      }
      return false
    }

    if (attempt()) return

    const deadline = Date.now() + timeoutMs
    const interval = setInterval(() => {
      if (attempt() || Date.now() > deadline) {
        clearInterval(interval)
        resolve([])
      }
    }, 500)
  })
}

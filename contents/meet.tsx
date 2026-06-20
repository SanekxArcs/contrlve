import React from "react"
import { createRoot } from "react-dom/client"
import type { PlasmoCSConfig } from "plasmo"
import cssText from "data-text:~style.css"
import GameApp from "~components/GameApp"

export const config: PlasmoCSConfig = {
  matches: ["https://meet.google.com/*"],
  run_at: "document_idle"
}

let mounted = false

function injectStyles() {
  if (document.getElementById("contrlve-styles")) return
  const style = document.createElement("style")
  style.id = "contrlve-styles"
  style.textContent = cssText
  document.head.appendChild(style)
}

function mount() {
  const buttonContainer = document.getElementById("browser-extension-center-buttons")
  if (!buttonContainer) return
  if (buttonContainer.querySelector("#contrlve-trigger")) return

  injectStyles()

  // Trigger button container — inside Meet's designated extension slot
  const triggerEl = document.createElement("div")
  triggerEl.id = "contrlve-trigger"
  triggerEl.style.display = "inline-flex"
  triggerEl.style.alignItems = "center"
  buttonContainer.appendChild(triggerEl)

  // Panel container — appended directly to body so it overlays everything
  const panelEl = document.createElement("div")
  panelEl.id = "contrlve-panel-root"
  document.body.appendChild(panelEl)

  createRoot(triggerEl).render(<GameApp panelRoot={panelEl} />)
  mounted = true
}

// Watch for Meet's button container to appear (it only exists during a call)
const observer = new MutationObserver(() => {
  if (!mounted) {
    mount()
  } else if (!document.getElementById("contrlve-trigger")) {
    // Re-mount if Meet rebuilt its DOM
    mounted = false
    document.getElementById("contrlve-panel-root")?.remove()
    mount()
  }
})

observer.observe(document.body, { childList: true, subtree: true })

// Also attempt immediately in case the call UI is already loaded
mount()

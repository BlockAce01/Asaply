import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: false
}

// Simple content script test - logs to page console
console.log("Asaply Content Script: plasmo-overlay loaded")

// Placeholder overlay component for future interactions (Magic Input, Vision Mode, etc.)
const PlasmoOverlay = () => {
  return null // No UI for scaffolding story
}

export default PlasmoOverlay

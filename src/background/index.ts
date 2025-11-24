// Background Service Worker for Asaply Chrome Extension
// Handles API orchestration, state consistency, and key rotation

console.log("Asaply Background Service Worker initialized")

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("Asaply extension installed successfully")
  } else if (details.reason === "update") {
    console.log("Asaply extension updated")
  }
})

// Side panel setup - ensure side panel is available
const chromeSidePanel = (chrome as typeof chrome & {
  sidePanel?: {
    setPanelBehavior?: (options: { openPanelOnActionClick: boolean }) => Promise<void>
  }
}).sidePanel

chromeSidePanel
  ?.setPanelBehavior?.({ openPanelOnActionClick: true })
  ?.catch((error: unknown) => console.error("Side panel setup error:", error))

// Message handler for communication between contexts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Background received message:", message)
  
  // Placeholder for future message routing (API calls, state management, etc.)
  switch (message.type) {
    case "PING":
      sendResponse({ status: "pong" })
      break
    default:
      console.warn("Unknown message type:", message.type)
  }
  
  return true // Keep message channel open for async response
})

export {}

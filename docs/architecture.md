# Asaply Technical Architecture

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| Oct 26, 2025 | 1.0 | Initial Architecture | Winston (Architect) |

## 1. Introduction
Asaply is a **Local-First**, **Client-Side Only** Browser Extension built on the **Plasmo Framework**. It adheres to a strict "No Backend" policy to ensure data sovereignty. All logic resides within the browser contexts (Side Panel, Background, Content Scripts), and persistence is managed via `chrome.storage.local`.

## 2. High-Level Architecture
*   **Style:** Event-Driven Client-Side Extension.
*   **Pattern:** **Service Worker Coordinator**. The Background Worker manages state consistency and API orchestration.
*   **Repository:** Monorepo (Single Package) via Plasmo.
*   **Isolation Strategy:**
    *   **Side Panel:** UI & PDF Text Extraction (DOM access required).
    *   **Background:** API Orchestration & Key Rotation (Persistent logic).
    *   **Content Scripts:** Page Interaction (Magic Input, Vision Mode).

### Data Flow Diagram
```mermaid
graph TD
    subgraph "Browser Context"
        SidePanel[Side Panel UI]
        ContentScript[Content Script (CSUI)]
    end
    subgraph "Extension Core"
        SW[Background Service Worker]
        Gemini[Gemini Service]
        KeyMgr[Key Manager]
    end
    subgraph "Storage"
        Local[(chrome.storage.local)]
    end
    SidePanel <-->|Msg: ANALYZE| SW
    ContentScript <-->|Msg: GENERATE| SW
    SW <--> Gemini
    SW <--> KeyMgr
    SW <--> Local
```

## 3. Tech Stack

| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | **Plasmo** | Latest | Manifest V3 scaffolding & HMR. |
| **Language** | **TypeScript** | 5.x | Type safety across contexts. |
| **UI Library** | **React** | 18.2.0 | Component-based UI. |
| **Styling** | **Tailwind CSS** | 3.4.x | Utility-first styling. |
| **PDF Parsing** | **pdfjs-dist** | **v3.11.174** | Text extraction (Side Panel). |
| **AI Model** | **Gemini 2.5 Flash** | API | Intelligence & Vision. |
| **State** | **@plasmohq/storage** | Latest | React hooks for Storage sync. |

## 4. Data Models (chrome.storage.local)

### Schema
```typescript
interface RootSchema {
  identity: {
    fullName: string;
    email: string;
    isLocked: boolean;
  };
  profiles: Array<{
    id: string;
    tag: string; // "QA", "DevOps"
    cvPdfBase64: string; // Raw file
    extractedData: { skills: string[], projects: any[] };
  }>;
  settings: {
    apiKeys: string[];
    currentKeyIndex: number;
  };
}
```

## 5. Component Architecture

### UI Components (`src/sidepanel/`)
*   **`DropZone`:** Handles PDF file drop. Executes `pdfjs-dist` logic locally to extract text. Sends `text` to Background for analysis.
*   **`DraggableCv`:** HTML5 Drag source. Reconstructs `File` object from `cvPdfBase64` on `dragstart`.

### Background Services (`src/background/`)
*   **`GeminiService`:** Singleton. Handles prompt construction and API requests.
*   **`KeyManagerService`:** Intercepts `429` errors. Rotates `currentKeyIndex`.

### Content Scripts (`src/contents/`)
*   **`ToastOverlay`:** **Plasmo CSUI** component. Mounts into Shadow DOM. Injects Tailwind styles. Displays status.
*   **`MagicInputListener`:** Listens for `contextmenu` events.

## 6. Core Workflows (Message Passing)

### PDF Ingestion
1.  **Side Panel:** User drops PDF.
2.  **Side Panel:** `pdf.js` extracts text (Main Thread).
3.  **Side Panel:** Sends `ANALYZE_CV` message to Background.
4.  **Background:** Gemini structures data -> Returns JSON.
5.  **Side Panel:** Saves `cvPdfBase64` to Storage (if `unlimitedStorage` granted).

### Key Rotation (Resilience)
1.  **Background:** Request fails with `429`.
2.  **KeyManager:** Increments index. Returns next key.
3.  **Background:** Retries request immediately.

## 7. Security & Standards
*   **CSP:** `connect-src https://generativelanguage.googleapis.com` ONLY.
*   **Sanitization:** AI output treated as `textContent` only.
*   **Async:** All Storage/Runtime calls must be `await`ed.
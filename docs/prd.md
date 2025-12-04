# Asaply Product Requirements Document (PRD)

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| Oct 26, 2025 | 3.0 | Final Decisions (SRS Basis) | Yugan Kavinda |

## 1. Goals and Background Context

### Goals
*   **Automate Job Application Friction:** Eliminate tedious tasks like parsing JDs, writing cover letters, and renaming files.
*   **Multi-Persona Management:** Enable users to seamlessly switch between distinct professional identities (e.g., Software Engineer, QA, DevOps) without data redundancy.
*   **Privacy-First Architecture:** Ensure 100% data sovereignty by storing all sensitive data (CVs, PII) locally via Chrome Storage, with no external backend.
*   **Intelligent Personalization:** Utilize Google Gemini 2.5 Flash to generate hyper-personalized content based on the intersection of the active persona and job description.

### Background Context
The target audience (IT undergraduates and fresh graduates) often faces the "Jack of All Trades" dilemma, applying for diverse roles simultaneously. The current manual process leads to high rejection rates due to generic applications, "Data Loss in Translation" (keywords missing), and unprofessional file naming.

Asaply bridges the gap between a user's static PDF resume and the dynamic requirements of job postings. It operates as a client-side browser extension using a "Two-Layer Data Architecture" to manage identity and persona data efficiently.

## 2. Requirements

### Functional Requirements (FR)
*   **FR1: PDF Parsing & Structuring:** The system shall client-side parse uploaded PDF resumes using `pdf.js` and utilize Gemini 2.5 Flash to structure extracted text into JSON.
*   **FR2: Two-Layer Data Architecture:** The system must implement a locking mechanism where Primary Data (Identity) is saved once and locked, while Secondary Data (Persona) is updated per upload.
*   **FR3: Multi-Persona Management:** The system shall automatically categorize uploaded CVs into personas (e.g., "QA Engineer") based on AI analysis.
*   **FR4: Text-Based JD Analysis:** Users must be able to activate a "Select Mode" to visually pick JD text elements from the DOM.
*   **FR5: Image-Based JD Analysis (Vision Mode):** The system shall utilize Gemini Vision to extract details from job advertisement images via a Context Menu.
*   **FR6: Context-Aware Profile Selection:** The system must automatically select the most relevant Persona ID based on JD analysis.
*   **FR7: Dynamic Content Generation:** The system shall generate contextual Cover Letters and Emails using the Active Persona's data.
*   **FR8: Magic Input (Smart Answer):** The system shall enable a "Generate Answer" Context Menu on text inputs to overwrite fields with contextual AI answers.
*   **FR9: Smart File Renaming & Drag-and-Drop:** The system must rename the internal PDF blob based on a user-defined template and provide a draggable icon.
*   **FR10: Data Sovereignty Controls:** The system shall provide Factory Reset and Export/Import JSON functionality.

### Non-Functional Requirements (NFR)
*   **NFR1: Performance:** JD Analysis and Profile Selection must complete within 5 seconds.
*   **NFR2: Capacity:** Requires `unlimitedStorage` permission for multiple PDF blobs.
*   **NFR3: Reliability:** Implement "Round-Robin" API Key rotation with silent failover on 429 errors.
*   **NFR4: Optimization:** Split Analysis and Generation into "Two-Phase Requests".
*   **NFR5: Privacy (Local-First):** No user data transmitted to any server other than Google Gemini API.
*   **NFR6: Security (CSP):** Strict CSP allowing only `generativelanguage.googleapis.com`.

## 3. User Interface Design Goals

### Overall UX Vision
Asaply operates as a **non-intrusive intelligent overlay** in the Chrome Side Panel. It facilitates context-driven interactions without forcing context switching.

### Key Interaction Paradigms
*   **Side Panel Centric:** Primary dashboard always visible.
*   **Drag-and-Drop First:** Intuitive upload/download actions.
*   **Context Menu Integrations:** Native-feeling triggers for "Magic Input" and "Flyer Analysis".
*   **Visual DOM Picker:** Visual hover-and-click to scrape JD text.

### Core Screens
1.  **Main Dashboard:** Active Persona Indicator, JD Summary, Match Score, Action Buttons, Draggable CV Icon.
2.  **Settings View:** API Key Manager, Identity Editor, Persona List, Data Sovereignty Actions.
3.  **Magic Input Overlay:** Toast notification during AI processing.

## 4. Technical Assumptions

*   **Repository:** Single Repository (Plasmo Framework).
*   **Architecture:** Client-Side Extension (Local-First). No backend.
*   **Framework:** Plasmo (React 18 + TypeScript + Tailwind CSS).
*   **AI Model:** Google Gemini 2.5 Flash.
*   **Storage:** `chrome.storage.local`.
*   **Critical Patterns:** Two-Phase API Strategy, Round-Robin Key Rotation, Strict CSP.

## 5. Epic List

*   **Epic 1: Foundation & Data Architecture:** Plasmo setup, `pdf.js` integration, Two-Layer storage logic.
*   **Epic 2: Intelligence Engine & Profile Logic:** Gemini integration, JSON structuring, Auto-tagging, Context matching.
*   **Epic 3: Smart Interactions & Content Gen:** Cover Letter Gen, Magic Input, Smart Renaming, Drag-and-Drop.
*   **Epic 4: Advanced Capabilities & Reliability:** Vision Mode, Key Rotation, Data Sovereignty.

## 6. Epic Details

### Epic 1: Foundation & Data Architecture
*   **Story 1.1: Project Scaffolding & Configuration** (Plasmo, React, Tailwind, Manifest V3).
*   **Story 1.2: PDF Parsing & Blob Storage** (pdf.js, Base64 conversion, local storage).
*   **Story 1.3: Two-Layer Data Logic** (Identity locking, Persona creation logic).
*   **Story 1.4: Basic Settings UI** (API Key input, Primary Data form).

### Epic 2: Intelligence Engine & Profile Logic
*   **Story 2.1: Gemini Service & CV Structuring** (API service, Prompt templates, JSON parsing).
*   **Story 2.2: Auto-Tagging & Classification** (Role classification, Tagging UI).
*   **Story 2.3: Visual DOM Picker** (Select Mode toggle, DOM highlighting, Persistence).
*   **Story 2.4: Context-Aware Matching Logic** (Matching algorithm, UI state switching).

### Epic 3: Smart Interactions & Content Gen
*   **Story 3.1: Dashboard UI & Cover Letter Gen** (Dashboard layout, Generation prompts).
*   **Story 3.2: Magic Input** (Context Menu, Content Script injection, Text overwriting).
*   **Story 3.3: Smart File Renaming** (Template logic, File object regeneration).
*   **Story 3.4: Drag-and-Drop Upload Zone** (Draggable component, Drop event handling).

### Epic 4: Advanced Capabilities & Reliability
*   **Story 4.1: Vision Mode** (Image Context Menu, Multimodal API call).
*   **Story 4.2: Round-Robin Key Manager** (Key rotation service, 429 interceptor).
*   **Story 4.3: Data Sovereignty** (Export/Import JSON, Factory Reset).
# Story 1.4: Basic Settings UI

Status: in-progress (Implementation: API Key Manager, Identity UI, Personas list implemented; UX improvements pending)

## Story

As a **User**,
I want **a dedicated Settings view where I can manage API Keys and review my stored identity data**,
so that **I can securely configure the extension and maintain visibility over my personal information**.

## Acceptance Criteria

1. **API Key Management:** Users can input, update, and clear their Google Gemini API keys in a secure form.
2. **Identity Review:** Users can view their locked/unlocked identity details in a read-only or edit mode (depending on lock status).
3. **Settings Navigation:** A "Settings" button in the main dashboard opens the Settings view; back navigation returns to dashboard.
4. **Validation & Feedback:** API key input includes validation (non-empty, basic format check) with clear error/success messaging.
5. **Secure Storage:** API keys are stored in `chrome.storage.local` with the rest of the profile data, encrypted if possible.
6. **Persona Overview:** Display a list of all stored personas with basic metadata (role, date created, active status).

## Tasks / Subtasks

 - [x] **Build Settings Layout Component** (AC: 1, 3)
  - [x] Create `src/components/Settings.tsx` with tab-based navigation (API Keys, Identity, Personas).
  - [x] Implement back button to return to Dashboard.
  - [x] Add Settings trigger button in Dashboard (`Configure` button in Dashboard footer and top nav switch).
  - [x] Responsive design for chrome side-panel (fixed width ~360px).

 - [x] **Implement API Key Manager** (AC: 1, 4, 5)
  - [x] Create form for API key input with label & helper text.
  - [x] Validate API key format (non-empty, alphanumeric + dash/underscore).
  - [x] Add "Save", "Clear", and "Test Connection" buttons.
  - [ ] Display success/error toasts on key operations. (Using alert() for now; toasts planned)
  - [x] Load existing API key from storage on component mount.
  - [ ] Add security note about key storage (plaintext warning or encryption plan). (Plan: handle in Story 4.3)

 - [x] **Display Identity Information** (AC: 2)
  - [x] Show identity fields in read-only format when locked.
  - [x] Allow inline editing when identity is unlocked (reuse `IdentityForm` component).
  - [x] Display lock status with visual indicator (lock/unlock icon).
  - [ ] Show identity metadata (created date, last updated date). (Pending small UI addition)
  - [x] Handle "no identity" state with setup prompt.

 - [x] **Persona Overview Section** (AC: 6)
  - [x] Display list of all personas with: role, created date, active status badge.
  - [x] Add "Set Active" button for each persona.
  - [x] Add "Delete" button with confirmation dialog.
  - [x] Show empty state when no personas exist.
  - [x] Real-time update when personas change.

 - [x] **State Management & Persistence** (AC: 5)
  - [x] Integrate with `src/services/storage.ts` for read/write operations (new helpers for API key included).
  - [x] Use Plasmo Storage hooks for reactive app-level updates (see `src/App.tsx` `useStorage` for personas).
  - [x] Handle storage errors gracefully with basic user feedback and console errors (alerts in UI; toasts planned).
  - [x] Ensure Settings view reflects latest data from storage (chrome.storage.onChanged listener added)

 - [x] **Testing & Validation** (General)
  - [ ] Manual test: API key input, validation, and storage. (Pending manual verification)
  - [ ] Manual test: Identity display in locked/unlocked states. (Pending manual verification)
  - [ ] Manual test: Persona list updates on add/delete. (Pending manual verification)
  - [ ] Manual test: Back navigation preserves dashboard state. (Pending manual verification)
  - [ ] Manual test: Settings persists across extension reload. (Pending manual verification)

## Dev Notes

- **Component Architecture:**
  - `Settings.tsx` - Main container with tab navigation.
  - Reuse `IdentityForm.tsx` for editing unlocked identity.
  - Persona list as simple table/card layout.

- **Storage Operations:**
  - `getIdentity()` - Retrieve current identity.
  - `getPersonas()` - Retrieve all personas.
  - `setApiKey(key: string)` - Store API key in `settings` object (implemented via `StorageService.setApiKey`).
  - `getApiKey()` - Retrieve API key (implemented via `StorageService.getApiKey`).

- **UX Considerations:**
  - API key field should be password-masked by default.
  - "Test Connection" button should validate key with a quick Gemini API call.
  - Confirm dialogs before destructive actions (clear key, delete persona).
  - Toast notifications for all async operations. (Currently using alerts; plan to replace with toasts)

- **Security Notes:**
  - No server transmission of API keys (local-only storage).
  - Consider environment variable approach for extension build.
  - Plan for encryption layer in Story 4.3 (Data Sovereignty).
 - **Security Notes:**
   - API keys are stored locally in `chrome.storage.local` as part of the `settings` object.
   - Encryption or secure storage is not part of this story; encryption/obfuscation is tracked in Story 4.3.
   - Never send keys to remote servers (keys must remain local only unless explicitly designed otherwise).

### Project Structure Notes

- **Alignment:** Implements Epic 1, Story 1.4 from PRD - Basic Settings UI.
- **Dependencies:** 
  - Requires Story 1.1 (scaffolding) to be complete.
  - Requires Story 1.2 (PDF parsing) to be complete.
  - Requires Story 1.3 (two-layer data) to be complete.
- **Variances:** Identity editing mode deferred to later story if lock mechanism makes it unnecessary.

### References

- [Source: docs/prd.md#3-user-interface-design - Settings View specification]
- [Source: docs/prd.md#5-epic-details - Epic 1, Story 1.4]
- [Source: docs/architecture.md#4-data-models - StorageSchema with API key field]

## Dev Agent Record

### Context Reference
<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used
<!-- To be filled during implementation -->

### Debug Log References
<!-- To be filled during implementation -->

### Completion Notes List
- Implemented `Settings` view with API Key management (save/clear/test) and a header/back button.
- Implemented Identity binary states (locked/unlocked) and integrated `IdentityForm` for editing.
- Implemented Personas list with Set Active and Delete operations, plus Danger Zone reset option.
- Storage updates: added `getApiKey`, `setApiKey`, `clearApiKey` helpers in `StorageService`.
- Added `src/services/api.ts` with `testApiKey` for basic API key health checks (placeholder; may require Gemini endpoint updates).
- Wired `Dashboard` Configure button and `Settings` onBack handler in `App.tsx`.

### File List
- `src/components/Settings.tsx` — New/updated: Settings view with API Keys, Identity, Personas, and Danger Zone.
- `src/components/Dashboard.tsx` — Added Configure button to open Settings.
- `src/App.tsx` — Added `onBack` wiring and tab changes for Settings.
- `src/services/storage.ts` — Added `getApiKey`, `setApiKey`, and `clearApiKey` helpers and quota error handling.
- `src/services/api.ts` — New: `testApiKey` helper (basic health-check using a public endpoint).
- `src/components/IdentityForm.tsx` — Reused as edit UI for Identity.

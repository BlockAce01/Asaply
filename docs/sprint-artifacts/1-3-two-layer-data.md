# Story 1.3: Two-Layer Data Logic

Status: done

## Story

As a **User**,
I want **the system to implement a two-layer data architecture that locks my identity once set and dynamically manages multiple personas**,
so that **I can maintain a single source of truth for my primary data while seamlessly switching between different professional identities without data redundancy**.

## Acceptance Criteria

1.  **Identity Locking Mechanism:** Once the user sets their Identity (Primary Data), it cannot be overwritten by subsequent CV uploads unless explicitly unlocked in Settings.
2.  **Persona Creation Logic:** When a PDF is uploaded, if Identity is locked, only create/update a Persona profile; if Identity is not locked, prompt user to set Identity first.
3.  **Active Persona Selection:** Implement logic to track and switch the `activePersonaId` in storage, with UI feedback in the Side Panel.
4.  **Storage Schema Enforcement:** Ensure all storage operations adhere to the `StorageSchema` interface with proper TypeScript validation.
5.  **Persona Management UI:** Users can view, select, and delete personas from the Settings view.

## Tasks / Subtasks

- [x] **Implement Identity Locking Logic** (AC: 1)
  - [x] Add `isLocked` boolean field to Identity interface.
  - [x] Create utility function to check if Identity is locked before updates.
  - [x] Implement unlock mechanism in Settings UI with confirmation dialog.
  - [x] Add visual indicator (lock icon) in Settings when Identity is locked.
- [x] **Build Persona Creation Workflow** (AC: 2)
  - [x] Modify PDF upload handler to check Identity lock status.
  - [x] If Identity unlocked → Show Identity setup form before creating Persona.
  - [x] If Identity locked → Create new Persona directly with auto-generated ID.
  - [x] Prevent duplicate personas (check if persona with same role already exists).
  - [x] Add timestamp tracking (`createdAt`, `updatedAt`) for each Persona.
- [x] **Implement Active Persona State** (AC: 3)
  - [x] Create storage service method to get/set `activePersonaId`.
  - [x] Add visual indicator in Side Panel showing currently active Persona.
  - [x] Implement persona switching logic with state persistence.
  - [x] Ensure dashboard updates when active persona changes.
- [x] **Enforce Storage Schema Validation** (AC: 4)
  - [x] Update storage service to use strict TypeScript interfaces.
  - [x] Add runtime validation for storage read/write operations.
  - [x] Implement migration logic for existing data structures.
  - [x] Add error handling for schema mismatches.
- [x] **Create Persona Management UI** (AC: 5)
  - [x] Build persona list component in Settings view.
  - [x] Add "Set Active" button for each persona.
  - [x] Implement delete persona functionality with confirmation.
  - [x] Show persona metadata (role, created date, active status).
  - [x] Add empty state when no personas exist.

## Dev Notes

- **Architecture Patterns:**
  - **Two-Layer Separation:** Identity = Immutable (once locked), Personas = Dynamic (CRUD operations).
  - **Storage Isolation:** Identity and Personas are separate keys in `chrome.storage.local` for atomic updates.
  - **State Consistency:** Use Plasmo Storage hooks to ensure UI reactivity across components.

- **Source Tree Components:**
  - `src/types/schema.ts` (Update Identity interface with `isLocked`)
  - `src/services/storage.ts` (Add locking logic, persona CRUD methods)
  - `src/components/Settings.tsx` (Identity lock/unlock UI, Persona manager)
  - `src/components/Dashboard.tsx` (Active persona indicator)
  - `src/sidepanel.tsx` (Orchestrate persona switching)

- **Testing Standards:**
  - Test Identity lock prevents overwrites during CV upload.
  - Verify persona creation fails gracefully when Identity is not set.
  - Test active persona switching persists across browser restarts.
  - Validate schema migration handles legacy data structures.
  - Test concurrent persona operations (create/delete/switch).

- **Edge Cases:**
  - Handle scenario where user deletes the currently active persona.
  - Prevent deletion of last remaining persona (require at least one).
  - Handle storage quota exceeded during persona creation.
  - Validate persona role uniqueness or allow duplicates with timestamps.

### Project Structure Notes

- **Alignment:** Implements Epic 1, Story 1.3 from PRD - Two-Layer Data Architecture.
- **Dependencies:** 
  - Requires Story 1.1 (scaffolding) to be complete.
  - Requires Story 1.2 (PDF parsing & storage) to be complete.
- **Variances:** None expected. Schema closely follows architecture.md specifications.

### References

- [Source: docs/prd.md#2-requirements - FR2: Two-Layer Data Architecture]
- [Source: docs/prd.md#6-epic-details - Epic 1, Story 1.3]
- [Source: docs/architecture.md#4-data-models - RootSchema definition]
- [Source: docs/architecture.md#6-core-workflows - PDF Ingestion workflow with locking]

## Dev Agent Record

### Context Reference
<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

Claude Sonnet 4.5 (November 25, 2025)

### Debug Log References

<!-- To be filled during implementation -->

### Completion Notes List

1. **Schema Update**: Added `isLocked` boolean to Identity interface in `src/types/schema.ts`
2. **Storage Service Enhancement**: Implemented comprehensive locking utilities including:
   - `isIdentityLocked()`: Check lock status
   - `lockIdentity()` / `unlockIdentity()`: Toggle lock state
   - `updateIdentity()`: Validates lock before allowing updates
   - `getActivePersonaId()` / `setActivePersona()`: Active persona management
   - `getActivePersona()`: Retrieve currently active persona
   - Enhanced `deletePersona()`: Prevents deletion of last persona, auto-switches active if needed
   - Enhanced `addPersona()`: Automatically sets first persona as active
3. **IdentityForm Component**: Created new component (`src/components/IdentityForm.tsx`) with:
   - Full identity form with all fields (name, email, phone, socials, bio)
   - First-time setup mode with lock-on-save checkbox
   - Edit mode for updating unlocked identity
   - Support for AI-extracted initial data
   - Proper validation and error handling
4. **FirstTimeSetup Component**: NEW wizard-based onboarding flow (`src/components/FirstTimeSetup.tsx`):
   - 3-step progress indicator (Upload CV → Review Details → Complete)
   - Step 1: CV upload with AI extraction
   - Step 2: Review and customize AI-extracted identity data
   - Step 3: Completion confirmation
   - Basic regex-based extraction (placeholder for Gemini API in Story 2.1)
   - Privacy-first messaging
5. **DropZone Enhancement**: Updated to support both regular and first-time flows:
   - Checks for identity existence before allowing persona creation
   - `skipIdentityCheck` prop for first-time setup workflow
   - Conditional storage saving based on context
   - Triggers identity setup flow if missing
   - Improved error messaging
6. **Settings Component Overhaul**: Comprehensive persona management UI:
   - Identity section with lock/unlock toggle
   - Visual lock status indicator
   - Persona list with active status highlighting
   - Set Active and Delete buttons for each persona
   - Empty state handling
   - Real-time data loading and refresh
7. **Dashboard Updates**: 
   - First-time setup wizard integration
   - Full-screen setup experience for new users
   - Active persona display in draggable CV filename
   - Conditional rendering based on identity state
   - Improved persona dropdown with active indicator
8. **App.tsx State Management**: 
   - Enhanced persona change handler with storage service integration
   - Tab switch refresh to sync Settings changes
   - Proper active persona initialization
9. **Build Validation**: Successfully built with Plasmo (chrome-mv3) with no TypeScript errors

**UX Enhancement**: First-time users now experience a guided onboarding where they upload their CV first, AI extracts their identity information, and they can review/customize before finalizing. This addresses the issue of AI mistakes by giving users full control to verify and correct extracted data.

### File List

- `src/types/schema.ts` - Updated Identity interface with isLocked field
- `src/services/storage.ts` - Added identity locking and persona management utilities
- `src/components/IdentityForm.tsx` - Identity setup/editing component with AI extraction support
- `src/components/FirstTimeSetup.tsx` - NEW: 3-step onboarding wizard with AI extraction and review
- `src/components/DropZone.tsx` - Updated to check identity and support first-time flow
- `src/components/Settings.tsx` - Complete overhaul with persona management UI
- `src/components/Dashboard.tsx` - Added first-time setup integration and active persona display
- `src/App.tsx` - Enhanced state management and synchronization

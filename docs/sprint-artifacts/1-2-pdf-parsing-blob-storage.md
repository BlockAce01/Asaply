# Story 1.2: PDF Parsing & Blob Storage

Status: done

## Story

As a **Developer**,
I want **to integrate PDF parsing with `pdf.js` and implement secure blob storage in `chrome.storage.local`**,
so that **users can upload their CVs, extract text content, and store the raw PDF data locally for multi-persona management**.

## Acceptance Criteria

1.  **PDF Parsing Integration:** `pdfjs-dist` library is integrated and can extract text from uploaded PDF files in the Side Panel context.
2.  **Base64 Blob Conversion:** Uploaded PDF files are converted to Base64 strings for storage in `chrome.storage.local`.
3.  **Storage Implementation:** Implement storage service using `@plasmohq/storage` with proper schema for storing identity and persona data.
4.  **File Upload UI:** Create a drag-and-drop zone component in the Side Panel that accepts PDF files and triggers the parsing workflow.
5.  **Storage Quota Handling:** Request `unlimitedStorage` permission and handle storage quota errors gracefully.

## Tasks / Subtasks

- [x] **Install PDF.js** (AC: 1)
  - [x] Install `pdfjs-dist` package (v3.11.174 as per architecture).
  - [x] Configure PDF.js worker for Plasmo/React environment.
  - [x] Create PDF parser utility function.
- [x] **Implement Base64 Conversion** (AC: 2)
  - [x] Create utility to convert File to Base64 string.
  - [x] Implement File reconstruction from Base64 (for drag-and-drop export).
  - [x] Add error handling for large files.
- [x] **Setup Storage Service** (AC: 3)
  - [x] Install `@plasmohq/storage` package.
  - [x] Define TypeScript interfaces for `RootSchema` (Identity, Profiles, Settings).
  - [x] Create Storage service wrapper with type-safe methods.
  - [x] Add `unlimitedStorage` permission to manifest.
- [x] **Build Upload UI Component** (AC: 4)
  - [x] Create `DropZone` component with drag-and-drop handlers.
  - [x] Add file type validation (PDF only).
  - [x] Display upload progress/status feedback.
  - [x] Integrate PDF parsing on file drop.
- [x] **Storage Quota Management** (AC: 5)
  - [x] Add quota check before storing PDF blobs.
  - [x] Implement error handling for quota exceeded scenarios.
  - [x] Display storage usage statistics in Settings.

## Dev Notes

- **Architecture Patterns:**
  - **PDF Parsing:** Must run in Side Panel context (Main Thread) as per architecture. Do NOT attempt in Background Worker.
  - **Storage Schema:** Follow Two-Layer Data Architecture from PRD (Identity locked, Personas dynamic).
  - **File Size Limits:** While `unlimitedStorage` is requested, implement practical limits (e.g., warn if PDF > 5MB).

- **Source Tree Components:**
  - `src/sidepanel/components/DropZone.tsx`
  - `src/services/pdf-parser.ts`
  - `src/services/storage.ts`
  - `src/types/schema.ts`

- **Testing Standards:**
  - Test with various PDF sizes (small, medium, large).
  - Verify storage persistence across browser restarts.
  - Test quota exceeded error handling.
  - Validate Base64 encoding/decoding integrity.

### Project Structure Notes

- **Alignment:** Implements Epic 1, Story 1.2 from PRD.
- **Dependencies:** Requires Story 1.1 (scaffolding) to be complete.
- **Variances:** None expected.

### References

- [Source: docs/prd.md#6-epic-details - Epic 1: Foundation & Data Architecture]
- [Source: docs/architecture.md#3-tech-stack - PDF Parsing with pdfjs-dist]
- [Source: docs/architecture.md#4-data-models - RootSchema definition]
- [Source: docs/architecture.md#6-core-workflows - PDF Ingestion workflow]

## Dev Agent Record

### Context Reference
<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

<!-- To be filled when work begins -->

### Debug Log References

<!-- To be filled during implementation -->

### Completion Notes List

<!-- To be filled when story is complete -->

### File List

<!-- To be filled during implementation -->

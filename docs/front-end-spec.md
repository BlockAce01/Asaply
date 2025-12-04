# Asaply UI/UX Specification

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| Oct 26, 2025 | 1.0 | Initial UI/UX Spec | Sally (UX Expert) |

## 1. Introduction

### Overall UX Goals & Principles
*   **Target User Personas:**
    *   **The Multi-Role Applicant:** IT undergraduates/interns applying for disparate roles (SE, QA, DevOps) who need to shape-shift their professional identity instantly.
    *   **The Volume Applier:** Users applying to 10+ jobs a day who need speed and automation.
*   **Usability Goals:**
    *   **Zero Context Switching:** Side Panel brings tools *to* the job post.
    *   **Trust through Transparency:** Immediate visual feedback for all "invisible" background actions.
    *   **< 5 Second Rule:** Interactions must feel instantaneous.
*   **Design Principles:**
    *   **Compact Density:** Optimize for narrow Side Panel.
    *   **Native Integration:** Context menus/overlays feel like browser features.
    *   **Drag-First:** Primary file handling interaction.

## 2. Information Architecture (IA)

### Site Map
```mermaid
graph TD
    Ext[Asaply Extension] --> SP[Side Panel]
    Ext --> CS[Content Script / Overlays]

    %% Side Panel
    SP --> Nav[Global Navigation]
    Nav --> TabDash[Dashboard Tab]
    Nav --> TabSet[Settings Tab]

    %% Dashboard Components
    TabDash --> Status[Active Persona Indicator]
    TabDash --> JD[JD Analysis Card]
    TabDash --> Act[Action Panel]
    Act --> GenCL[Generate Cover Letter]
    Act --> DragCV[Draggable CV Icon]

    %% Settings Components
    TabSet --> API[API Key Manager]
    TabSet --> ID[Identity Editor]
    TabSet --> Profiles[Profile Manager]
    TabSet --> Danger[Danger Zone]

    %% External Interactions
    CS --> Magic[Magic Input Overlay]
    CS --> Vision[Vision Analysis Feedback]
    CS --> Picker[DOM Picker Highlighter]
```

### Navigation Structure
*   **Primary:** Persistent Top Tab Bar (Dashboard / Settings).
*   **Secondary:** Accordions within Settings.

## 3. User Flows

### Flow 1: CV Ingestion
**Goal:** Upload resume to create persona.
1.  **Entry:** Drag & Drop in Settings.
2.  **Process:** System parses text -> AI Analyzes -> Checks Identity Lock.
3.  **Success:** New Persona added with Auto-Tag (e.g., "QA Engineer").

### Flow 2: Application Loop
**Goal:** Apply for a job.
1.  **Trigger:** Open Job Page -> Auto-Analyze JD.
2.  **Match:** System selects Best Persona -> Updates Dashboard.
3.  **Action:**
    *   **Generate:** Click button -> Copy Cover Letter.
    *   **Upload:** Drag "Renamed CV" Icon -> Drop on website.

### Flow 3: Magic Input
**Goal:** Answer form question.
1.  **Trigger:** Right-click input -> "Generate Answer".
2.  **Process:** Capture context -> Send to AI -> Show Toast.
3.  **Success:** Overwrite input value with AI response.

## 4. Visual Specification

### Key Screen Layouts
*   **Main Dashboard:** Vertical stack. Sticky Header/Footer. Central JD Card with Match Score.
*   **Settings View:** Accordion-based config. "Danger Zone" at bottom with red branding.
*   **Magic Input Overlay:** Floating "Toast" notification (Spinner -> Success Check).

### Design System
*   **Framework:** Tailwind CSS (Utility-first).
*   **Colors:** Primary Blue (`#3B82F6`), Success Emerald (`#10B981`), Warning Amber (`#F59E0B`).
*   **Typography:** Inter/System Sans (`text-sm`, `text-xs`).
*   **Icons:** Lucide React (Clean, stroke-based).

### Accessibility & Responsiveness
*   **Compliance:** WCAG AA. Full Keyboard Navigation (`Tab` support in Side Panel).
*   **Responsiveness:** Fluid layout (min-width 320px).

## 5. Next Steps
1.  **Review:** Stakeholder sign-off on "Magic Input" interaction.
2.  **Handoff:** Provide spec to Architect for Component Design.
3.  **Assets:** Prepare SVG assets for "Draggable CV" icon.
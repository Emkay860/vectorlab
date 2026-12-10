# VectorLab

**VectorLab** is an open-source, AI-native UI design, prototyping, and code export studio built with Next.js, React, Tailwind CSS, and the Gemini API. It combines an infinite pan-and-zoom canvas, flexbox-backed auto-layout, interactive screen prototyping, and natural-language UI generation (**VectorLab Make AI**) into a self-hostable web workspace.

---

## Project Vision & End Goal

The long-term end goal of **VectorLab** is to build a **production-grade, open-source AI-native UI design and code studio** with zero proprietary lock-in.

Rather than treating AI generation, visual design, and frontend code as separate tools, VectorLab aims to unify them in one open, extensible platform where:

1. **Designers and developers work in the same structural model** — every visual frame maps cleanly to flexbox layout rules, design tokens, and idiomatic React + Tailwind CSS code.
2. **AI is a native canvas co-creator** — natural-language prompts generate and iteratively refine editable, multi-layer vector trees directly on the canvas rather than static raster mockups.
3. **Teams own their files and workflows** — open JSON document schemas, self-hostable cloud/local persistence, and extensible plugin/export pipelines replace closed proprietary formats.

### Long-Term Roadmap

- [x] Local browser persistence (localStorage; one working document per browser)
- [ ] Cloud storage adapters (IndexedDB / Firestore / PostgreSQL)
- [ ] Real-time multiplayer collaboration with live cursors and CRDT state sync
- [ ] Full vector path (Bezier pen tool), SVG import, and raster PNG/WebP export
- [ ] Reusable design system components, variants, and synchronized design tokens
- [ ] Bidirectional code sync (import React/Tailwind JSX back into editable canvas nodes)

---

## Key Features & App Details

### 1. Infinite Design Canvas
- **Pan & Zoom Workspace**: Smooth trackpad/mouse-wheel panning, `Ctrl/Cmd + Scroll` zooming (`10%` to `500%`), toggleable dot-matrix grid, and dedicated Hand (`H`) tool.
- **Direct Manipulation**: Draw frames, rectangles, ellipses, and text layers directly on the canvas; drag to reposition; resize via 8-point bounding box handles; double-click text layers to edit inline.
- **Undo / Redo History**: Full document state history stack (`Ctrl/Cmd + Z` and `Ctrl/Cmd + Y` / `Ctrl/Cmd + Shift + Z`).
- **Canvas Comments**: Drop spatial comment pins (`C`) onto the canvas during design reviews.

### 2. Layers, UI Kit & Multi-Page Management
- **Hierarchical Layer Tree**: Expand/collapse nested frames, toggle layer visibility or lock state, duplicate, or delete nodes.
- **VectorLab Design System Kit**: Drag-and-drop or click-to-insert prebuilt auto-layout presets (Primary Button, Input Field, Badge Tag).
- **Multi-Page Documents**: Organize screens and design systems across multiple pages within a single `VectorDocument`.

### 3. Property Inspector & Auto Layout
- **Geometry & Styling**: Edit `X`, `Y`, `W`, `H`, corner radius, rotation angle, solid/gradient fills, and typography (`Inter`, `Roboto`, `Playfair Display`, `Plus Jakarta Sans`, `Monospace`).
- **Flexbox Auto Layout**: Configure `HORIZONTAL` (row) or `VERTICAL` (column) layout modes, primary/counter axis alignment, padding, and item spacing/gap.
- **Alignment Toolbar**: Align selected nodes left, center, right, top, middle, or bottom.

### 4. VectorLab Make AI (Prompt-to-UI)
- **Natural-Language Component Generation**: Describe a UI screen or component (or pick from quick preset prompts) to generate structured `VectorNode` trees via `POST /api/gemini/generate-ui` (`gemini-3.6-flash`).
- **Iterative Editing**: Select an existing frame or node on the canvas and toggle **Iterate on selected** to modify or expand it with AI.

### 5. Interactive Prototyping & Presentation Mode
- **Prototype Connections**: Attach `ON_CLICK` navigation links between elements and target screen frames, visualized on the canvas with dashed SVG Bezier arrows.
- **Device Presenter**: Preview interactive flows in Desktop (`960x600`) or Mobile (`375x680`) device frames with back/reset navigation history.

### 6. Code & Asset Export
- **Inspect Code Tab & Export Modal**: Generate and copy **React + Tailwind CSS** components, **HTML**, **SVG** vector downloads (`.svg`), or full **VectorLab Document Schema** backups (`.json`).

### Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `V` | Move / Select tool |
| `F` | Frame tool |
| `R` | Rectangle tool |
| `T` | Text tool |
| `H` | Hand (Pan) tool |
| Hold `Space` | Temporarily pan the canvas |
| `C` | Comment pin tool |
| `P` | Prototype tool |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Shift + Z` / `Ctrl + Y` | Redo |
| `Delete` / `Backspace` | Delete selected nodes |
| `Ctrl / Cmd + Scroll` | Zoom in / out |

### Tech Stack

- **Framework**: Next.js 15 (App Router, React 19, TypeScript)
- **Styling**: Tailwind CSS v4
- **Icons & Motion**: `lucide-react`, `motion`
- **AI Integration**: `@google/genai` (server-side API route)

---

## Setup & Local Development

### Prerequisites

- **Node.js** `18.18+` or `20+` (or **Bun**)
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/) (required for **VectorLab Make AI**)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-org>/vectorlab.git
cd vectorlab
```

### 2. Install Dependencies

```bash
npm install
# or
bun install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and supply your server-side Gemini API key:

```bash
cp .env.example .env.local
```

```env
# Required for VectorLab Make AI component generation (server-side only)
GEMINI_API_KEY="your_gemini_api_key_here"

# Optional: Public hosting URL
APP_URL="http://localhost:3000"
```

> **Security Note:** Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. All Gemini requests are proxied through the Next.js server route at `/api/gemini/generate-ui`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build & Lint Verification

```bash
npm run lint
npm run build
npm run start
```

---

## Current Limitations

VectorLab is under active development. Contributors and users should be aware of the following current limitations:

1. **Local-Only Persistence**: The active document is autosaved in this browser's localStorage. Comments and view state are session-only; use **Export → VectorLab Document Schema (.json)** for portable backups. Cloud sync and multiple documents are not implemented.
2. **Single-User Local Editing**: There is no authentication, user accounts, or real-time multiplayer WebSocket/CRDT synchronization yet.
3. **Partial Shape & Tool Coverage**:
   - Interactive drawing supports `FRAME`, `RECTANGLE`, `ELLIPSE`, `LINE`, `STAR`, and `TEXT`. Image layers can be rendered/imported but do not yet have a dedicated placement/upload workflow.
   - Complex vector path editing (`PATH` / Bezier pen tool) and multi-node grouping UI are not yet implemented.
4. **Partial Export & Image Support**:
   - SVG export supports frames, rectangles, ellipses, text, images, stars, lines, and paths. Gradients and effects may differ from the canvas renderer.
   - PNG export captures the selected visible layer at 2× resolution. JPG export and full-page canvas export are not available.
   - Remote images rendered inside canvas `IMAGE` nodes use standard `<img>` tags, and `next.config.ts` currently allows `picsum.photos` for Next.js `<Image>` optimization.
5. **AI Schema Depth Limit**: `POST /api/gemini/generate-ui` enforces a structured 3-level nested JSON response schema (`root -> children -> grandchildren`) for reliability, so complex requests with deeper hierarchies are flattened to three levels.
6. **Prototype Player Transitions & Triggers**: The Inspector exposes `On Hover` triggers and transition animations (`Slide Left`, `Slide Right`, `Dissolve`, `Instant`); advanced trigger and transition fidelity remains limited.

---

## How to Contribute

Contributions of all sizes are welcome! VectorLab is released under the **MIT License** and follows a standard GitHub Pull Request workflow.

### Contribution Workflow

1. **Fork the repository** on GitHub and clone your fork locally.
2. **Create a descriptive feature or bugfix branch** from `main`:
   ```bash
   git checkout -b feat/png-export
   # or
   git checkout -b fix/svg-image-serialization
   ```
3. **Make your changes** following existing TypeScript and Tailwind CSS conventions:
   - Keep `VectorNode`, `VectorPage`, and `VectorDocument` schema changes synchronized in `types/vectorlab.ts`.
   - Keep AI prompts and secrets strictly server-side inside `app/api/*`.
   - Use `lucide-react` for all UI icons.
4. **Verify your changes** before committing:
   ```bash
   npm run lint
   npm run build
   ```
5. **Commit and push** your branch:
   ```bash
   git commit -m "feat: add PNG raster export in ExportModal"
   git push origin feat/png-export
   ```
6. **Open a Pull Request** against `main` with:
   - A clear description of what changed and why.
   - Screenshots or short screen recordings for UI/canvas updates.
   - Steps to reproduce or test the new behavior.

### High-Impact Areas for Contributors

- Adding `localStorage` / IndexedDB auto-save and `.json` document import
- Implementing `LINE`, `STAR`, and `IMAGE` canvas drawing and SVG serialization
- Wiring PNG raster export in `ExportModal` using `html-to-image`
- Animating prototype transitions (`Slide Left`, `Slide Right`, `Dissolve`) with `motion` in `PrototypeModal`
- Expanding `RightInspector` controls (stroke editor, drop shadow/blur controls, opacity slider, font weight/alignment)

---

## License

This project is licensed under the [MIT License](./LICENSE).

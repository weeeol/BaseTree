# BaseTree

**BaseTree** is a web application that parses, analyzes, and visualizes the
architecture of any codebase. It combines Tree-sitter AST parsing with an
interactive, desktop-style window canvas so you can explore a repository from
the root folder down to individual functions, classes, and imports -- complete
with dependency tracking.

![Status](https://img.shields.io/badge/Status-MVP-indigo.svg)

## Features

- **GitHub URL parsing**: Paste any public GitHub repository URL and BaseTree
  downloads the zipball, parses it entirely in memory, and visualizes its
  structure.
- **Local ZIP uploads**: Working on a private or local project? Upload a
  `.zip` archive to generate the same AST map without a remote URL.
- **Deep AST extraction**: The Tree-sitter engine inspects `.js`, `.ts`, `.py`,
  `.java`, `.go`, and `.cpp` files to extract functions, classes, and imports,
  then runs a second pass to map dependency edges (which symbols use which
  imports and functions).
- **Window-style Architecture Canvas**: Instead of a static tree graph, the
  canvas behaves like a desktop. A root window opens first; clicking a folder
  or file opens its window, and clicking a function or class opens a detail
  window with its "Uses" and "Used by" dependencies. Windows can be dragged,
  focused, minimized, and closed, with a taskbar to manage them.
- **Search (Ctrl/Cmd+K)**: A command palette searches files, functions, and
  imports across the whole tree; non-matching rows are dimmed in open windows.
- **Graph filters**: Hide imports and/or test files from the canvas.
- **Low-token context export**: Export the architecture as a compact,
  indented `.txt` map -- ideal for feeding a repository structure into an LLM
  prompt without blowing the context window. A PNG snapshot of the canvas can
  also be downloaded.

## Tech Stack

### Frontend (Dashboard)

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS v4 (neo-brutalist design system)
- **State**: Zustand
- **Animation**: Framer Motion
- **Icons**: Lucide

### Backend (AST Engine)

- **Server**: Python and FastAPI (Uvicorn)
- **Concurrency**: Fully asynchronous, with heavy AST extraction offloaded to
  a thread pool
- **ZIP processing**: Native `zipfile` with in-memory buffer parsing (no
  local temp files), plus size/count limits to guard against zip bombs
- **Parsers**: `tree-sitter` native bindings for JS/TS, Python, Go, Java,
  and C++

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) for the frontend
- [Python 3.10+](https://www.python.org/downloads/) for the backend

### 1. Start the Backend API

The backend fetches repositories, parses ZIP buffers, extracts ASTs, and
resolves dependencies.

```bash
cd backend
python -m venv venv
# Windows (PowerShell):  venv\Scripts\Activate.ps1
# Windows (cmd):         venv\Scripts\activate.bat
# macOS/Linux:           source venv/bin/activate
pip install -r requirements.txt
python app.py
# Server runs on http://localhost:3001
```

### 2. Start the Frontend Dashboard

The frontend handles the interactive window canvas and file uploads.

```bash
cd frontend
npm install
npm run dev
# Vite runs on http://localhost:5173
```

Then open http://localhost:5173, paste a GitHub repository URL (or upload a
ZIP), and start clicking through the windows.

## How the Canvas Works

```
+--------------------------------------------------------------+
|  Architecture Canvas                              [Close all]|
|  +-------------+   +----------------+                        |
|  | repo/       |   | src/           |   +----------------+   |
|  |  > frontend |   |  > App.jsx     |   | App.jsx        |   |
|  |  > backend  |   |  > main.jsx    |   |  > Functions   |   |
|  +-------------+   +----------------+   |  > Imports     |   |
|                                         +----------------+   |
|  [repo/] [src/] [App.jsx]  <- taskbar                        |
+--------------------------------------------------------------+
```

- The root window opens automatically when a repository loads.
- Click a folder or file row to open its window; windows cascade so they do
  not fully overlap.
- Drag a window by its title bar to move it; click to focus it.
- Use the minimize/close buttons on the title bar, or the taskbar at the
  bottom, to manage open windows.
- Clicking a function or class opens a detail window listing what it uses
  and what uses it -- click any entry to jump to that symbol's window.

## Low-Token AST Map Example

The "Export Map" feature converts the JSON tree into a clean, hierarchical
text view optimized for AI context:

```text
- src/
  - App.jsx (uses: react, ./Sidebar)
  - main.jsx
- backend/
  - app.py (uses: fastapi, uvicorn)
```

## Project Structure

```text
BaseTree/
|-- backend/
|   |-- app.py               # FastAPI app: /api/tree and /api/upload
|   |-- parser.py            # Tree-sitter extraction + dependency edges
|   |-- core/
|   |   `-- tree_builder.py  # ZIP -> folder/file/symbol tree
|   |-- models/
|   |   `-- schemas.py       # Request models
|   `-- requirements.txt
`-- frontend/
    |-- index.html           # Entry page + instant loading splash
    `-- src/
        |-- App.jsx
        |-- components/
        |   |-- ArchitectureCanvas.jsx  # Desktop canvas + taskbar
        |   |-- WindowFrame.jsx         # Draggable OS-style window
        |   |-- Sidebar.jsx             # Import controls + filters
        |   |-- CommandPalette.jsx      # Ctrl/Cmd+K search
        |   |-- DownloadButton.jsx      # PNG snapshot export
        |   `-- LoadingScreen.jsx       # Animated loading screen
        |-- store/
        |   `-- useStore.js  # Zustand store (tree, windows, filters)
        `-- utils/
            `-- exportAst.js # Low-token .txt map export
```

## License

MIT License

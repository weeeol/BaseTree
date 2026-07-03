# BaseTree AI Agent Rules

Welcome to the BaseTree repository. When working on this project, adhere strictly to the following architectural guidelines and context constraints.

## Tech Stack
- **Frontend**: React 18, Vite, Zustand (State Management), React Flow (Graph Visuals), TailwindCSS (v4)
- **Backend**: Python 3, FastAPI, Uvicorn, tree-sitter (AST Parsing)
- **Design System**: Neo-Brutalism (high contrast, thick black borders `#000000`, vibrant primary colors `bg-yellow-300`, `bg-cyan-300`, `bg-purple-400`, uppercase bold typography, sharp corners). **No rounded corners.**

## Running the Servers
- From the root directory, you can run both servers concurrently using: `npm run dev`
- Or manually:
  - Backend: `cd backend && py app.py` (runs Uvicorn programmatically on port 3001)
  - Frontend: `cd frontend && npm run dev` (runs Vite on port 5173)

## Architectural Constraints
- **AST Parsing**: Do NOT use regex for code parsing. We strictly use `tree-sitter`.
- **Backend Concurrency**: The backend uses FastAPI. Since `tree-sitter` and AST mapping operations are CPU-bound and blocking, they MUST be wrapped in `fastapi.concurrency.run_in_threadpool` to prevent blocking the async event loop.
- **Frontend State**: All complex state is hoisted to `useStore.js` (Zustand). Do not use `useState` for global application state (like search queries, parsed nodes, or errors).
- **Network Requests**: The frontend uses `fetch` within `useStore.js`. Do not add `axios`.

## Folder Structure
- `backend/core/`: Contains heavy business logic (like AST tree building).
- `backend/models/`: Contains Pydantic models.
- `backend/parser.py`: Contains the raw `tree-sitter` wrapper.
- `frontend/src/utils/`: Contains utility functions to keep components clean.

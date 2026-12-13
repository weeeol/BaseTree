import { create } from 'zustand';

const useStore = create((set) => ({
  treeData: null,
  edges: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  filters: {
    hideImports: false,
    hideTests: false,
  },
  // Window manager state for the Architecture Canvas desktop
  openWindows: [], // [{ id, nodeId, x, y, z }]
  focusedWindowId: null,
  minimizedWindows: new Set(),
  windowCounter: 0,

  openWindow: (nodeId, position) => set((state) => {
    const existing = state.openWindows.find((w) => w.nodeId === nodeId);
    if (existing) {
      const minimizedWindows = new Set(state.minimizedWindows);
      minimizedWindows.delete(existing.id);
      return {
        focusedWindowId: existing.id,
        minimizedWindows,
        openWindows: state.openWindows.map((w) =>
          w.id === existing.id ? { ...w, z: state.windowCounter + 1 } : w
        ),
        windowCounter: state.windowCounter + 1,
      };
    }
    const id = `win-${state.windowCounter}`;
    const z = state.windowCounter + 1;
    return {
      openWindows: [...state.openWindows, { id, nodeId, x: position.x, y: position.y, z }],
      focusedWindowId: id,
      windowCounter: state.windowCounter + 1,
    };
  }),

  closeWindow: (windowId) => set((state) => {
    const remaining = state.openWindows.filter((w) => w.id !== windowId);
    const minimizedWindows = new Set(state.minimizedWindows);
    minimizedWindows.delete(windowId);
    let focusedWindowId = state.focusedWindowId;
    if (focusedWindowId === windowId) {
      const top = [...remaining].sort((a, b) => b.z - a.z)[0];
      focusedWindowId = top ? top.id : null;
    }
    return { openWindows: remaining, minimizedWindows, focusedWindowId };
  }),

  focusWindow: (windowId) => set((state) => {
    if (state.focusedWindowId === windowId) return state;
    const minimizedWindows = new Set(state.minimizedWindows);
    minimizedWindows.delete(windowId);
    return {
      focusedWindowId: windowId,
      minimizedWindows,
      openWindows: state.openWindows.map((w) =>
        w.id === windowId ? { ...w, z: state.windowCounter + 1 } : w
      ),
      windowCounter: state.windowCounter + 1,
    };
  }),

  toggleMinimize: (windowId) => set((state) => {
    const minimizedWindows = new Set(state.minimizedWindows);
    if (minimizedWindows.has(windowId)) {
      minimizedWindows.delete(windowId);
      return {
        minimizedWindows,
        focusedWindowId: windowId,
        openWindows: state.openWindows.map((w) =>
          w.id === windowId ? { ...w, z: state.windowCounter + 1 } : w
        ),
        windowCounter: state.windowCounter + 1,
      };
    }
    minimizedWindows.add(windowId);
    let focusedWindowId = state.focusedWindowId;
    if (focusedWindowId === windowId) {
      const visible = state.openWindows.filter(
        (w) => w.id !== windowId && !minimizedWindows.has(w.id)
      );
      const top = [...visible].sort((a, b) => b.z - a.z)[0];
      focusedWindowId = top ? top.id : null;
    }
    return { minimizedWindows, focusedWindowId };
  }),

  closeAllWindows: () => set({
    openWindows: [],
    focusedWindowId: null,
    minimizedWindows: new Set(),
  }),

  resetWindows: () => set({
    openWindows: [],
    focusedWindowId: null,
    minimizedWindows: new Set(),
    windowCounter: 0,
  }),

  setFilter: (key, value) => set((state) => ({ 
    filters: { ...state.filters, [key]: value } 
  })),
  setSearchQuery: (query) => set({ searchQuery: query }),
  clearError: () => set({ error: null }),

  fetchTreeUrl: async (url) => {
    set({ isLoading: true, error: null, searchQuery: '', openWindows: [], focusedWindowId: null, minimizedWindows: new Set(), windowCounter: 0 });
    
    try {
      const response = await fetch('http://localhost:3001/api/tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error(`Server error (${response.status}). The repository might be too large or the server timed out.`);
      }

      if (!response.ok) throw new Error(data?.error || 'Failed to fetch repository data');
      
      set({ 
        treeData: data.tree, 
        edges: data.edges || [],
        isLoading: false
      });
    } catch (err) {
      console.error(err);
      let errorMessage = err.message;
      if (err.name === 'TypeError' && errorMessage.includes('Failed to fetch')) {
        errorMessage = 'Network error or server timeout. The repository might be too large to parse synchronously.';
      }
      set({ error: errorMessage, isLoading: false });
    }
  },

  uploadZip: async (file) => {
    set({ isLoading: true, error: null, searchQuery: '', openWindows: [], focusedWindowId: null, minimizedWindows: new Set(), windowCounter: 0 });

    try {
      const formData = new FormData();
      formData.append('zipfile', file);

      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error(`Server error (${response.status}). The repository might be too large or the server timed out.`);
      }

      if (!response.ok) throw new Error(data?.error || 'Failed to process ZIP file');
      
      set({ 
        treeData: data.tree, 
        edges: data.edges || [],
        isLoading: false
      });
    } catch (err) {
      console.error(err);
      let errorMessage = err.message;
      if (err.name === 'TypeError' && errorMessage.includes('Failed to fetch')) {
        errorMessage = 'Network error or server timeout. The repository might be too large to parse synchronously.';
      }
      set({ error: errorMessage, isLoading: false });
    }
  }
}));

export default useStore;

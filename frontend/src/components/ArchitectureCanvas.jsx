import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Folder,
  FileCode2,
  File,
  FunctionSquare,
  Box,
  Download,
  ArrowRight,
  ChevronRight,
  MousePointerClick,
  LayoutGrid,
} from 'lucide-react';
import WindowFrame from './WindowFrame';
import useStore from '../store/useStore';

const GROUP_TYPES = new Set(['function_group', 'class_group', 'import_group']);

function isTestFile(node) {
  const name = (node.name || '').toLowerCase();
  return (
    name.includes('.test.') ||
    name.includes('.spec.') ||
    name.startsWith('test_') ||
    name.endsWith('_test.go')
  );
}

function visibleChildren(node, filters) {
  if (!node?.children) return [];
  return node.children.filter((child) => {
    const type = child.attributes?.type;
    if (filters.hideImports && (type === 'import' || type === 'import_group')) return false;
    if (filters.hideTests && type === 'blob' && isTestFile(child)) return false;
    return true;
  });
}

function countFiles(node) {
  if (!node) return 0;
  if (node.attributes?.type === 'blob') return 1;
  return (node.children || []).reduce((sum, c) => sum + countFiles(c), 0);
}

function formatSize(bytes) {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function typeIcon(type, className = 'w-5 h-5') {
  switch (type) {
    case 'tree':
      return <Folder className={className} strokeWidth={2.5} />;
    case 'blob':
      return <FileCode2 className={className} strokeWidth={2.5} />;
    case 'function':
      return <FunctionSquare className={className} strokeWidth={2.5} />;
    case 'class':
      return <Box className={className} strokeWidth={2.5} />;
    case 'import':
      return <Download className={className} strokeWidth={2.5} />;
    default:
      return <File className={className} strokeWidth={2.5} />;
  }
}

function typeBadge(type) {
  switch (type) {
    case 'tree':
      return 'Folder';
    case 'blob':
      return 'File';
    case 'function':
      return 'Function';
    case 'class':
      return 'Class';
    case 'import':
      return 'Import';
    case 'function_group':
      return 'Functions';
    case 'class_group':
      return 'Classes';
    case 'import_group':
      return 'Imports';
    default:
      return type || 'Node';
  }
}

export default function ArchitectureCanvas() {
  const {
    treeData,
    edges: dependencyEdges,
    searchQuery,
    filters,
    openWindows,
    focusedWindowId,
    minimizedWindows,
    openWindow,
    closeWindow,
    focusWindow,
    toggleMinimize,
    closeAllWindows,
  } = useStore();

  const desktopRef = useRef(null);
  const cascadeRef = useRef(0);
  const [desktopSize, setDesktopSize] = useState({ width: 900, height: 600 });

  // Index every node by path for O(1) lookup
  const nodeIndex = useMemo(() => {
    const index = new Map();
    const walk = (node) => {
      if (!node) return;
      const path = node.attributes?.path;
      if (path) index.set(path, node);
      (node.children || []).forEach(walk);
    };
    walk(treeData);
    return index;
  }, [treeData]);

  // Dependency lookup: nodeId -> { uses: Set, usedBy: Set }
  const depIndex = useMemo(() => {
    const index = new Map();
    const ensure = (id) => {
      if (!index.has(id)) index.set(id, { uses: new Set(), usedBy: new Set() });
      return index.get(id);
    };
    (dependencyEdges || []).forEach((e) => {
      ensure(e.source).uses.add(e.target);
      ensure(e.target).usedBy.add(e.source);
    });
    return index;
  }, [dependencyEdges]);

  // Track desktop size for cascade placement / clamping
  useEffect(() => {
    const el = desktopRef.current;
    if (!el) return;
    const update = () => setDesktopSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cascadePosition = (width = 340) => {
    const step = cascadeRef.current;
    cascadeRef.current += 1;
    const maxX = Math.max(16, desktopSize.width - width - 16);
    const maxY = Math.max(16, desktopSize.height - 320);
    return {
      x: Math.min(24 + (step % 6) * 36, maxX),
      y: Math.min(24 + (step % 6) * 32, maxY),
    };
  };

  const openNodeWindow = (node) => {
    const path = node.attributes?.path;
    if (!path) return;
    openWindow(path, cascadePosition());
  };

  // Open the root window when a new tree loads
  useEffect(() => {
    if (!treeData) return;
    cascadeRef.current = 0;
    const rootPath = treeData.attributes?.path;
    if (rootPath) {
      openWindow(rootPath, { x: 24, y: 24 });
      cascadeRef.current = 1;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [treeData]);

  const matchesSearch = (node) =>
    !searchQuery?.trim() ||
    (node.name || '').toLowerCase().includes(searchQuery.toLowerCase());

  const renderRow = (child) => {
    const type = child.attributes?.type;
    const isGroup = GROUP_TYPES.has(type);
    const isFolder = type === 'tree';
    const isFile = type === 'blob';
    const isLeafSymbol = type === 'function' || type === 'class' || type === 'import';
    const hasChildren = (child.children || []).length > 0;
    const clickable = isFolder || isFile || isGroup || isLeafSymbol;
    const match = matchesSearch(child);
    const size = formatSize(child.attributes?.size);
    const fileCount = isFolder ? countFiles(child) : 0;

    return (
      <button
        key={child.attributes?.path || child.name}
        type="button"
        disabled={!clickable}
        onClick={() => clickable && openNodeWindow(child)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 border-b-2 border-black/10 text-left transition-colors ${
          clickable ? 'hover:bg-yellow-200 cursor-pointer' : 'cursor-default'
        } ${match ? '' : 'opacity-30 grayscale'}`}
      >
        <span className="shrink-0">{typeIcon(type)}</span>
        <span className="flex-1 min-w-0">
          <span className="block font-black text-sm uppercase tracking-wide truncate">
            {child.name}
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-500">
            {typeBadge(type)}
            {size ? ` · ${size}` : ''}
            {fileCount ? ` · ${fileCount} files` : ''}
          </span>
        </span>
        {clickable && <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={3} />}
      </button>
    );
  };

  const renderDepList = (title, ids, emptyText) => (
    <div>
      <h4 className="font-black text-xs uppercase tracking-widest mb-2 bg-yellow-300 inline-block px-2 py-0.5 border-2 border-black">
        {title}
      </h4>
      {ids.length === 0 ? (
        <p className="text-xs font-bold text-gray-500">{emptyText}</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {ids.map((id) => {
            const depNode = nodeIndex.get(id);
            if (!depNode) return null;
            const depType = depNode.attributes?.type;
            return (
              <button
                key={id}
                type="button"
                onClick={() => openNodeWindow(depNode)}
                className="flex items-center gap-2 px-2 py-1.5 bg-white border-2 border-black brutalist-shadow-sm hover:bg-cyan-200 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all text-left"
              >
                {typeIcon(depType, 'w-4 h-4')}
                <span className="flex-1 min-w-0 font-bold text-xs truncate">{depNode.name}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderWindowBody = (win) => {
    const node = nodeIndex.get(win.nodeId);
    if (!node) {
      return (
        <div className="p-4 text-sm font-bold">
          This item is no longer available.
          <button
            type="button"
            onClick={() => closeWindow(win.id)}
            className="mt-3 block px-3 py-1.5 bg-red-400 border-2 border-black font-black uppercase text-xs brutalist-shadow-sm"
          >
            Close window
          </button>
        </div>
      );
    }

    const type = node.attributes?.type;
    const children = visibleChildren(node, filters);

    // Leaf symbol window: details + dependencies
    if (type === 'function' || type === 'class' || type === 'import') {
      const deps = depIndex.get(win.nodeId) || { uses: new Set(), usedBy: new Set() };
      const parentPath = win.nodeId.split('#')[0];
      return (
        <div className="p-4 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-white border-3 border-black brutalist-shadow-sm">
              {typeIcon(type, 'w-6 h-6')}
            </span>
            <div className="min-w-0">
              <p className="font-black text-base break-words">{node.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                {typeBadge(type)} · {parentPath}
              </p>
            </div>
          </div>
          {renderDepList('Uses', [...deps.uses], 'No outgoing dependencies.')}
          {renderDepList('Used by', [...deps.usedBy], 'Nothing depends on this.')}
        </div>
      );
    }

    // Folder / file / group window: list of children
    return (
      <div>
        {children.length === 0 ? (
          <p className="p-4 text-sm font-bold text-gray-500">
            {type === 'blob' ? 'No symbols parsed in this file.' : 'Empty — nothing to show.'}
          </p>
        ) : (
          children.map(renderRow)
        )}
      </div>
    );
  };

  const visibleWindows = openWindows.filter((w) => !minimizedWindows.has(w.id));
  const totalFiles = treeData ? countFiles(treeData) : 0;

  return (
    <div className="w-full h-full bg-white border-4 border-black brutalist-shadow overflow-hidden relative flex flex-col">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b-4 border-black bg-[#fafafa]">
        <div className="flex items-center gap-3 min-w-0">
          <h3 className="font-black text-black text-lg uppercase tracking-widest bg-yellow-300 px-3 py-1 border-3 border-black brutalist-shadow-sm inline-flex items-center gap-2">
            <LayoutGrid className="w-5 h-5" strokeWidth={2.5} />
            Architecture Canvas
          </h3>
          <p className="hidden md:block text-black font-bold text-xs bg-white px-2 py-1 border-2 border-black brutalist-shadow-sm">
            Click a folder or file to open its window. Drag title bars to move windows.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-block text-[10px] font-black uppercase tracking-widest bg-white px-2 py-1 border-2 border-black">
            {openWindows.length} open · {totalFiles} files
          </span>
          <button
            type="button"
            onClick={closeAllWindows}
            disabled={openWindows.length === 0}
            className="px-3 py-1.5 bg-white hover:bg-red-300 text-black font-black uppercase tracking-widest text-xs border-3 border-black brutalist-shadow-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            Close all
          </button>
        </div>
      </div>

      {/* Desktop */}
      <div
        ref={desktopRef}
        className="relative flex-1 overflow-hidden bg-[#fafafa]"
        style={{
          backgroundImage: 'radial-gradient(circle, #000 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) closeAllWindows();
        }}
      >
        <AnimatePresence>
          {visibleWindows.map((win) => {
            const node = nodeIndex.get(win.nodeId);
            const title = node ? node.name : win.nodeId;
            const type = node?.attributes?.type || 'blob';
            return (
              <WindowFrame key={win.id} window={win} title={title} type={type}>
                {renderWindowBody(win)}
              </WindowFrame>
            );
          })}
        </AnimatePresence>

        {openWindows.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none px-6 text-center">
            <div className="p-4 bg-cyan-300 border-4 border-black brutalist-shadow">
              <MousePointerClick className="w-10 h-10 text-black" strokeWidth={2.5} />
            </div>
            <p className="font-black uppercase tracking-widest text-lg bg-white px-3 py-1 border-3 border-black brutalist-shadow-sm">
              Desktop cleared
            </p>
            <p className="text-sm font-bold text-gray-600 max-w-xs">
              Use “Open root” below, or click any folder or file inside an open window to explore
              the architecture.
            </p>
            {treeData && (
              <button
                type="button"
                onClick={() =>
                  openWindow(treeData.attributes?.path, { x: 24, y: 24 })
                }
                className="pointer-events-auto px-4 py-2 bg-cyan-300 hover:bg-cyan-200 text-black font-black uppercase tracking-widest text-sm border-3 border-black brutalist-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                Open root window
              </button>
            )}
          </div>
        )}
      </div>

      {/* Taskbar */}
      {openWindows.length > 0 && (
        <div className="shrink-0 flex items-center gap-2 px-3 py-2 border-t-4 border-black bg-white overflow-x-auto">
          <span className="text-[10px] font-black uppercase tracking-widest shrink-0">
            Windows:
          </span>
          {openWindows.map((win) => {
            const node = nodeIndex.get(win.nodeId);
            const isMinimized = minimizedWindows.has(win.id);
            const isFocused = focusedWindowId === win.id && !isMinimized;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => (isMinimized ? toggleMinimize(win.id) : focusWindow(win.id))}
                className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-black text-xs font-black uppercase tracking-wide transition-all ${
                  isFocused
                    ? 'bg-yellow-300 brutalist-shadow-sm'
                    : isMinimized
                      ? 'bg-gray-200 text-gray-500'
                      : 'bg-white hover:bg-yellow-100'
                }`}
              >
                {typeIcon(node?.attributes?.type || 'blob', 'w-3.5 h-3.5')}
                <span className="max-w-[140px] truncate">{node?.name || win.nodeId}</span>
                <span
                  role="button"
                  aria-label={`Close ${node?.name || 'window'}`}
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow(win.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      closeWindow(win.id);
                    }
                  }}
                  className="ml-1 w-4 h-4 flex items-center justify-center border border-black bg-white hover:bg-red-400 text-[10px] leading-none"
                >
                  ×
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

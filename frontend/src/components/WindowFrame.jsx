import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Minus } from 'lucide-react';
import useStore from '../store/useStore';

const TITLE_BAR_COLORS = {
  tree: 'bg-cyan-300',
  blob: 'bg-white',
  function_group: 'bg-yellow-300',
  class_group: 'bg-yellow-300',
  import_group: 'bg-yellow-300',
  function: 'bg-pink-300',
  class: 'bg-purple-300',
  import: 'bg-green-300',
};

export default function WindowFrame({ window: win, title, type, children, width = 340 }) {
  const { focusedWindowId, focusWindow, closeWindow, toggleMinimize } = useStore();
  const isFocused = focusedWindowId === win.id;
  const dragOffset = useRef({ dx: 0, dy: 0 });
  const dragRef = useRef(null);

  const handleTitlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    focusWindow(win.id);
    dragOffset.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    const el = dragRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);

    const onMove = (ev) => {
      const parent = el.offsetParent;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const x = Math.min(Math.max(ev.clientX - dragOffset.current.dx, 0), rect.width - 80);
      const y = Math.min(Math.max(ev.clientY - dragOffset.current.dy, 0), rect.height - 40);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    };
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  };

  return (
    <motion.div
      ref={dragRef}
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      onPointerDown={() => focusWindow(win.id)}
      className={`absolute flex flex-col bg-white border-4 border-black ${
        isFocused ? 'brutalist-shadow' : 'shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
      }`}
      style={{
        left: win.x,
        top: win.y,
        width,
        zIndex: win.z,
        touchAction: 'none',
      }}
    >
      <div
        onPointerDown={handleTitlePointerDown}
        className={`flex items-center gap-2 px-3 py-2 border-b-4 border-black cursor-grab active:cursor-grabbing select-none ${
          TITLE_BAR_COLORS[type] || 'bg-white'
        } ${isFocused ? '' : 'opacity-70'}`}
      >
        <span className="flex-1 min-w-0 font-black text-xs uppercase tracking-widest truncate">
          {title}
        </span>
        <button
          type="button"
          aria-label={`Minimize ${title}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleMinimize(win.id);
          }}
          className="nodrag shrink-0 w-6 h-6 flex items-center justify-center bg-white border-2 border-black hover:bg-yellow-300 transition-colors"
        >
          <Minus className="w-4 h-4" strokeWidth={3} />
        </button>
        <button
          type="button"
          aria-label={`Close ${title}`}
          onClick={(e) => {
            e.stopPropagation();
            closeWindow(win.id);
          }}
          className="nodrag shrink-0 w-6 h-6 flex items-center justify-center bg-white border-2 border-black hover:bg-red-400 transition-colors"
        >
          <X className="w-4 h-4" strokeWidth={3} />
        </button>
      </div>
      <div className="overflow-y-auto max-h-[420px]">{children}</div>
    </motion.div>
  );
}

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Network } from 'lucide-react';

const STATUS_MESSAGES = ['Loading workspace', 'Preparing canvas', 'Almost ready'];

export default function LoadingScreen() {
    const reduceMotion = useReducedMotion();
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        if (reduceMotion) return;
        const interval = setInterval(() => {
            setMessageIndex((i) => (i + 1) % STATUS_MESSAGES.length);
        }, 700);
        return () => clearInterval(interval);
    }, [reduceMotion]);

    return (
        <motion.div
            role="status"
            aria-live="polite"
            aria-label="Loading BaseTree"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fafafa] text-black font-sans"
        >
            <motion.div
                animate={reduceMotion ? undefined : { rotate: [0, -5, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="p-6 bg-cyan-300 border-4 border-black brutalist-shadow mb-8"
            >
                <Network className="w-16 h-16 text-black" strokeWidth={2} />
            </motion.div>

            <h1 className="text-4xl font-black tracking-tighter uppercase">BaseTree</h1>
            <p className="text-[10px] font-extrabold uppercase tracking-widest mt-2 bg-yellow-300 px-2 py-0.5 border-2 border-black">
                Architecture Visualizer
            </p>

            <div
                aria-hidden="true"
                className="mt-10 w-64 h-4 bg-white border-3 border-black brutalist-shadow-sm overflow-hidden relative"
            >
                <motion.div
                    className="absolute inset-y-0 w-1/3 bg-cyan-300 border-r-3 border-black"
                    animate={reduceMotion ? { x: '100%' } : { x: ['-110%', '320%'] }}
                    transition={
                        reduceMotion
                            ? { duration: 0.3 }
                            : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                    }
                />
            </div>

            <div className="mt-5 h-5 text-sm font-black uppercase tracking-widest">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={messageIndex}
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                        transition={{ duration: 0.2 }}
                        className="inline-block"
                    >
                        {STATUS_MESSAGES[messageIndex]}
                        {!reduceMotion && (
                            <span className="inline-flex ml-1">
                                {[0, 1, 2].map((i) => (
                                    <motion.span
                                        key={i}
                                        animate={{ opacity: [0.2, 1, 0.2] }}
                                        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                                    >
                                        .
                                    </motion.span>
                                ))}
                            </span>
                        )}
                    </motion.span>
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

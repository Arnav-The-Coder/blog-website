'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

export function UpvoteButton({ slug, initialCount }: { slug: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [reacted, setReacted] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch(`/api/posts/${slug}/reaction`)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.upvotes === 'number') setCount(d.upvotes);
        if (typeof d.hasReacted === 'boolean') setReacted(d.hasReacted);
      })
      .catch(() => {});
  }, [slug]);

  async function toggle() {
    if (pending) return;
    setPending(true);
    const optimisticReact = !reacted;
    setReacted(optimisticReact);
    setCount((c) => c + (optimisticReact ? 1 : -1));
    setPulse((n) => n + 1);
    try {
      const res = await fetch(`/api/posts/${slug}/reaction`, { method: 'POST' });
      const data = await res.json();
      if (typeof data.upvotes === 'number') setCount(data.upvotes);
      if (typeof data.hasReacted === 'boolean') setReacted(data.hasReacted);
    } catch {
      // revert
      setReacted(!optimisticReact);
      setCount((c) => c + (optimisticReact ? -1 : 1));
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={reacted}
      aria-label={reacted ? 'Remove upvote' : 'Upvote this post'}
      className={`group relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
        reacted
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-ink-200 bg-white text-ink-700 hover:border-ink-400'
      }`}
    >
      <motion.span
        key={pulse}
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.4, 1] }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="inline-flex"
      >
        <Heart
          className="h-4 w-4"
          fill={reacted ? 'currentColor' : 'none'}
          strokeWidth={2}
        />
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={count}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -6, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="font-mono tabular-nums"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, RotateCcw, Sparkles } from "lucide-react";

type Option = { _id?: string; text: string; isCorrect: boolean };
type Mcq = {
  _id?: string;
  question: string;
  options: Option[];
  explanation?: string;
};

export function Quiz({ mcqs }: { mcqs: Mcq[] }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = mcqs[idx];
  const totalQuestions = mcqs.length;
  const correctIndex = useMemo(
    () => current?.options.findIndex((o) => o.isCorrect) ?? -1,
    [current],
  );

  if (!mcqs.length) return null;

  function choose(i: number) {
    if (revealed) return;
    setSelected(i);
    setRevealed(true);
    if (current.options[i]?.isCorrect) setCorrectCount((c) => c + 1);
  }

  function next() {
    if (idx + 1 >= totalQuestions) {
      setFinished(true);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setRevealed(false);
  }

  function reset() {
    setIdx(0);
    setSelected(null);
    setRevealed(false);
    setCorrectCount(0);
    setFinished(false);
  }

  return (
    <section className="mt-16 not-prose">
      <div className="mb-6 flex items-center gap-3">
        <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">
          quick check
        </span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
          {Math.min(idx + 1, totalQuestions)} / {totalQuestions}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm transition dark:border-slate-700 dark:bg-slate-950/95">
        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div
              key="finished"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="text-center py-6"
            >
              <motion.div
                initial={{ scale: 0.6, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
                className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 text-white"
              >
                <Sparkles className="h-6 w-6" />
              </motion.div>
              <h3 className="font-serif text-2xl text-slate-950 dark:text-white mb-1">
                {correctCount} of {totalQuestions} correct
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">
                {correctCount === totalQuestions
                  ? "Clean run. Nice."
                  : "Worth re-reading the relevant section."}
              </p>
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 transition dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
              >
                <RotateCcw className="h-4 w-4" />
                Try again
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`q-${idx}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug mb-5">
                {current.question}
              </h3>
              <div className="space-y-2.5">
                {current.options.map((opt, i) => {
                  const isSelected = selected === i;
                  const isCorrect = opt.isCorrect;
                  const showResult = revealed && (isSelected || isCorrect);
                  return (
                    <motion.button
                      key={opt._id ?? i}
                      onClick={() => choose(i)}
                      disabled={revealed}
                      whileTap={revealed ? {} : { scale: 0.99 }}
                      animate={
                        showResult && isSelected && !isCorrect
                          ? { x: [0, -6, 6, -4, 4, 0] }
                          : {}
                      }
                      transition={{ duration: 0.35 }}
                      className={[
                        "w-full text-left rounded-xl border px-4 py-3 transition-colors flex items-center justify-between gap-3",
                        revealed
                          ? isCorrect
                            ? "border-emerald-500 bg-emerald-50 text-slate-950 dark:bg-emerald-500/15 dark:text-slate-100"
                            : isSelected
                              ? "border-rose-500 bg-rose-50 text-slate-950 dark:bg-rose-500/15 dark:text-slate-100"
                              : "border-slate-100 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          : "border-slate-200 bg-white hover:border-slate-400 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500 dark:text-slate-100",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-slate-400 dark:text-slate-500 w-5">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt.text}</span>
                      </span>
                      <AnimatePresence>
                        {revealed && (isCorrect || isSelected) && (
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              type: "spring",
                              stiffness: 220,
                              damping: 14,
                            }}
                            className={
                              isCorrect ? "text-emerald-600" : "text-rose-600"
                            }
                          >
                            {isCorrect ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              <X className="h-5 w-5" />
                            )}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {revealed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                      <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
                        {selected !== null &&
                        current.options[selected]?.isCorrect
                          ? "correct"
                          : "not quite"}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {current.explanation ||
                          (correctIndex >= 0
                            ? `The correct answer is "${current.options[correctIndex].text}".`
                            : "")}
                      </p>
                    </div>
                    <div className="mt-5 flex justify-end">
                      <button
                        onClick={next}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
                      >
                        {idx + 1 >= totalQuestions
                          ? "See result"
                          : "Next question"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

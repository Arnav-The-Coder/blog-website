"use client";

import { Plus, Trash2, Check } from "lucide-react";

export type McqDraft = {
  question: string;
  options: { text: string; isCorrect: boolean }[];
  explanation: string;
};

export function McqBuilder({
  mcqs,
  onChange,
}: {
  mcqs: McqDraft[];
  onChange: (next: McqDraft[]) => void;
}) {
  function update(i: number, patch: Partial<McqDraft>) {
    onChange(mcqs.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  }

  function addQuestion() {
    onChange([
      ...mcqs,
      {
        question: "",
        options: [
          { text: "", isCorrect: true },
          { text: "", isCorrect: false },
        ],
        explanation: "",
      },
    ]);
  }

  function removeQuestion(i: number) {
    onChange(mcqs.filter((_, idx) => idx !== i));
  }

  function setOptionText(qi: number, oi: number, text: string) {
    update(qi, {
      options: mcqs[qi].options.map((o, idx) =>
        idx === oi ? { ...o, text } : o,
      ),
    });
  }

  function setCorrect(qi: number, oi: number) {
    update(qi, {
      options: mcqs[qi].options.map((o, idx) => ({
        ...o,
        isCorrect: idx === oi,
      })),
    });
  }

  function addOption(qi: number) {
    if (mcqs[qi].options.length >= 6) return;
    update(qi, {
      options: [...mcqs[qi].options, { text: "", isCorrect: false }],
    });
  }

  function removeOption(qi: number, oi: number) {
    if (mcqs[qi].options.length <= 2) return;
    const removingCorrect = mcqs[qi].options[oi].isCorrect;
    let nextOpts = mcqs[qi].options.filter((_, idx) => idx !== oi);
    if (removingCorrect && nextOpts.length > 0) {
      nextOpts = nextOpts.map((o, idx) => ({ ...o, isCorrect: idx === 0 }));
    }
    update(qi, { options: nextOpts });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif text-lg text-slate-950 dark:text-white">
            Quick-check questions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Optional. Shown at the end of the post — readers tap to check
            understanding.
          </p>
        </div>
        <button
          type="button"
          onClick={addQuestion}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 transition dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-500"
        >
          <Plus className="h-3.5 w-3.5" />
          Add question
        </button>
      </div>

      {mcqs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No questions yet.
        </div>
      ) : (
        <ul className="space-y-4">
          {mcqs.map((m, qi) => (
            <li
              key={qi}
              className="rounded-xl border border-slate-200 bg-white p-4 transition dark:border-slate-700 dark:bg-slate-950"
            >
              <div className="flex items-start gap-3 mb-3">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-2.5">
                  Q{qi + 1}
                </span>
                <input
                  type="text"
                  value={m.question}
                  onChange={(e) => update(qi, { question: e.target.value })}
                  placeholder="Question prompt…"
                  className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 focus:border-slate-900 outline-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-400"
                />
                <button
                  type="button"
                  onClick={() => removeQuestion(qi)}
                  className="p-2 text-ink-400 hover:text-rose-600 transition"
                  aria-label="Remove question"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <ul className="space-y-2 pl-7">
                {m.options.map((opt, oi) => (
                  <li key={oi} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrect(qi, oi)}
                      title={opt.isCorrect ? "Correct answer" : "Mark correct"}
                      className={`h-5 w-5 rounded-full border flex items-center justify-center transition ${
                        opt.isCorrect
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-slate-300 hover:border-slate-500 dark:border-slate-700 dark:hover:border-slate-500"
                      }`}
                    >
                      {opt.isCorrect && <Check className="h-3 w-3" />}
                    </button>
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => setOptionText(qi, oi, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                      className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-950 focus:border-slate-900 outline-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-400"
                    />
                    {m.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qi, oi)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition dark:text-slate-500"
                        aria-label="Remove option"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                ))}
                {m.options.length < 6 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => addOption(qi)}
                      className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 inline-flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" />
                      add option
                    </button>
                  </li>
                )}
              </ul>

              <div className="mt-3 pl-7">
                <label className="block text-[11px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
                  explanation (optional)
                </label>
                <textarea
                  value={m.explanation}
                  onChange={(e) => update(qi, { explanation: e.target.value })}
                  rows={2}
                  placeholder="Shown after the reader answers."
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 focus:border-slate-900 outline-none resize-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-400"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

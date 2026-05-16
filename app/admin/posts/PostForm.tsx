"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RichTextEditor } from "@/components/editor/Editor";
import { McqBuilder, type McqDraft } from "@/components/editor/McqBuilder";
import { Save, Eye, Trash2 } from "lucide-react";

export type PostFormInitial = {
  _id?: string;
  title: string;
  slug?: string;
  excerpt: string;
  contentHtml: string;
  tags: string[];
  published: boolean;
  mcqs: McqDraft[];
};

export function PostForm({ initial }: { initial: PostFormInitial }) {
  const router = useRouter();
  const isEditing = Boolean(initial._id);

  const [title, setTitle] = useState(initial.title);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [contentHtml, setContentHtml] = useState(initial.contentHtml);
  const [tagsInput, setTagsInput] = useState(initial.tags.join(", "));
  const [published, setPublished] = useState(initial.published);
  const [mcqs, setMcqs] = useState<McqDraft[]>(initial.mcqs);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function cleanedMcqs(): McqDraft[] {
    return mcqs
      .map((m) => ({
        ...m,
        question: m.question.trim(),
        explanation: m.explanation.trim(),
        options: m.options
          .map((o) => ({ ...o, text: o.text.trim() }))
          .filter((o) => o.text.length > 0),
      }))
      .filter(
        (m) =>
          m.question.length > 0 &&
          m.options.length >= 2 &&
          m.options.some((o) => o.isCorrect),
      );
  }

  async function save(opts?: { publish?: boolean }) {
    setSaving(true);
    setError(null);
    const publishNow = opts?.publish ?? published;

    const payload = {
      title: title.trim() || "Untitled",
      excerpt: excerpt.trim(),
      contentHtml,
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      published: publishNow,
      mcqs: cleanedMcqs(),
    };

    try {
      const res = await fetch(
        isEditing ? `/api/posts/${initial._id}` : "/api/posts",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Save failed");
      }
      const data = await res.json();
      if (!isEditing && data.post?._id) {
        router.replace(`/admin/posts/${data.post._id}`);
        router.refresh();
      } else {
        router.refresh();
      }
      if (publishNow !== published) setPublished(publishNow);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!isEditing) return;
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setSaving(true);
    try {
      await fetch(`/api/posts/${initial._id}`, { method: "DELETE" });
      router.replace("/admin");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
            {isEditing ? "editing post" : "new post"}
          </p>
          <h1 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
            {isEditing ? initial.title || "Untitled" : "Write something good."}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing && initial.slug && published && (
            <a
              href={`/${initial.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 transition dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
            >
              <Eye className="h-3.5 w-3.5" />
              preview live
            </a>
          )}
          <button
            type="button"
            onClick={() => save({ publish: false })}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 disabled:opacity-50 transition dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <Save className="h-4 w-4" />
            Save draft
          </button>
          <button
            type="button"
            onClick={() => save({ publish: true })}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 transition"
          >
            {published ? "Update live" : "Publish"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/70 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
            title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A title that earns the click."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-serif text-2xl text-slate-950 focus:border-slate-900 outline-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
            excerpt
          </label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            placeholder="One or two lines previewed on the home page."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-slate-900 outline-none resize-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">
            body
          </label>
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950/90">
            <RichTextEditor value={contentHtml} onChange={setContentHtml} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
              tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="ai, ontology, spec-driven"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 outline-none transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
              status
            </label>
            <div className="flex items-center gap-3 h-[38px]">
              <label className="inline-flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 bg-white text-slate-950 transition dark:border-slate-600 dark:bg-slate-900"
                />
                publish on save
              </label>
            </div>
          </div>
        </div>

        <McqBuilder mcqs={mcqs} onChange={setMcqs} />

        {isEditing && (
          <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={remove}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-sm text-rose-600 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-200"
            >
              <Trash2 className="h-4 w-4" />
              Delete post
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

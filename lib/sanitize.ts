/**
 * Lightweight HTML sanitizer for Tiptap output.
 * Tiptap already produces a constrained schema, but we strip <script>, <iframe>,
 * inline event handlers, and javascript: URLs as a defense-in-depth measure.
 */
const SCRIPT_RE = /<\s*(script|style|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi;
const TAG_RE = /<\/?(script|style|iframe|object|embed)\b[^>]*>/gi;
const ON_ATTR_RE = /\s*on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_HREF_RE = /\s(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi;

export function sanitizeHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(SCRIPT_RE, '')
    .replace(TAG_RE, '')
    .replace(ON_ATTR_RE, '')
    .replace(JS_HREF_RE, '');
}

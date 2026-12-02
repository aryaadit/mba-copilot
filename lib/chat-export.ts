/**
 * The "Download chat" file: a conversation as Markdown. Free of React and Next.js imports
 * so `node --test` runs it directly.
 */
import type { Message, Source } from '../app/types.ts';

const pad = (value: number): string => String(value).padStart(2, '0');

/** The local calendar date as `YYYY-MM-DD` (not UTC, so an evening download keeps its day). */
function localDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The downloaded file's name: `mba-copilot-chat-YYYY-MM-DD.md`. */
export function chatFilename(date: Date): string {
  return `mba-copilot-chat-${localDate(date)}.md`;
}

/** One source as the chat shows it: the document and its relevance percentage. */
function sourceLine({ filename, score }: Source): string {
  const name = filename.replace(/\s+/g, ' ').trim() || 'Unknown document';
  return Number.isFinite(score) ? `- ${name} (${Math.round(score * 100)}% relevance)` : `- ${name}`;
}

/** Every question, every answer, and under each answer the sources it used. */
export function chatToMarkdown(messages: readonly Message[], date: Date): string {
  const parts = ['# MBA Copilot chat', `Saved ${localDate(date)}`];
  for (const { role, content, sources } of messages) {
    parts.push(role === 'user' ? '## Question' : '## Answer', content.trim());
    if (sources && sources.length > 0) {
      parts.push('### Sources Used', sources.map(sourceLine).join('\n'));
    }
  }
  return `${parts.join('\n\n')}\n`;
}

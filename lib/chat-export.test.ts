import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Message } from '../app/types.ts';
import { chatFilename, chatToMarkdown } from './chat-export.ts';

// Dates are built from local parts, like the code under test, so the tests pass in any time zone.
const lateEvening = new Date(2026, 11, 2, 23, 59);

test('the file is named for the local date, with the month and day zero-padded', () => {
  assert.equal(chatFilename(lateEvening), 'mba-copilot-chat-2026-12-02.md');
  assert.equal(chatFilename(new Date(2026, 0, 5, 0, 5)), 'mba-copilot-chat-2026-01-05.md');
});

test('each question, each answer and the sources used for it are in the file', () => {
  const messages: Message[] = [
    { role: 'user', content: 'What is the main idea of the case?' },
    {
      role: 'assistant',
      content: 'Pricing power. (Source: case.pdf)',
      sources: [
        { text: 'excerpt one', score: 0.82, filename: 'Finance/case.pdf', document_id: 'a' },
        { text: 'excerpt two', score: 0.614, filename: 'slides.pptx', document_id: 'b' },
      ],
    },
    { role: 'user', content: 'And the risks?' },
    { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' },
  ];
  assert.equal(
    chatToMarkdown(messages, lateEvening),
    [
      '# MBA Copilot chat',
      '',
      'Saved 2026-12-02',
      '',
      '## Question',
      '',
      'What is the main idea of the case?',
      '',
      '## Answer',
      '',
      'Pricing power. (Source: case.pdf)',
      '',
      '### Sources Used',
      '',
      '- Finance/case.pdf (82% relevance)',
      '- slides.pptx (61% relevance)',
      '',
      '## Question',
      '',
      'And the risks?',
      '',
      '## Answer',
      '',
      'Sorry, I encountered an error. Please try again.',
      '',
    ].join('\n'),
  );
});

test('an answer without sources has no Sources Used section', () => {
  const markdown = chatToMarkdown(
    [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi there.', sources: [] },
    ],
    lateEvening,
  );
  assert.ok(!markdown.includes('Sources Used'));
});

test('a source with no usable score is listed without a percentage', () => {
  const markdown = chatToMarkdown(
    [
      {
        role: 'assistant',
        content: 'Answer.',
        sources: [{ text: '', score: Number.NaN, filename: 'notes\n  v2.md', document_id: 'c' }],
      },
    ],
    lateEvening,
  );
  assert.ok(markdown.endsWith('### Sources Used\n\n- notes v2.md\n'));
});

test('a source the backend sent without a file name is still listed', () => {
  const markdown = chatToMarkdown(
    [
      {
        role: 'assistant',
        content: 'Answer.',
        sources: [{ text: '', score: 0.5, filename: '', document_id: 'd' }],
      },
    ],
    lateEvening,
  );
  assert.ok(markdown.endsWith('- Unknown document (50% relevance)\n'));
});

test('an empty conversation is only the title and the date', () => {
  assert.equal(chatToMarkdown([], lateEvening), '# MBA Copilot chat\n\nSaved 2026-12-02\n');
});

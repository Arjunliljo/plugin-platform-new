import { describe, expect, it } from 'vitest';
import { createTestHost } from './helpers/create-test-host.ts';

describe('event from Notes to Audit trail', () => {
  it('records a new note', async () => {
    const { start, call } = await createTestHost();
    await start('notes');
    await start('audit-trail');

    await call('notes', 'POST', '/notes', { text: 'Buy milk' });

    const entries = await call('audit-trail', 'GET', '/entries');
    expect(entries).toEqual([
      expect.objectContaining({
        data: expect.objectContaining({
          eventName: 'note.created',
          source: 'notes',
          message: 'Note created: Buy milk',
        }),
      }),
    ]);
  });

  it('shows the last 20 events, newest first', async () => {
    const { start, call } = await createTestHost();
    await start('notes');
    await start('audit-trail');
    for (let i = 1; i <= 25; i++) await call('notes', 'POST', '/notes', { text: `Note ${i}` });

    const entries = (await call('audit-trail', 'GET', '/entries')) as {
      data: { message: string };
    }[];
    expect(entries).toHaveLength(20);
    expect(entries[0]?.data.message).toBe('Note created: Note 25');
  });

  it('records nothing while Audit trail is disabled, and Notes still works', async () => {
    const { start, lifecycle, call } = await createTestHost();
    await start('notes');
    await start('audit-trail');
    await lifecycle.disable('audit-trail');

    await call('notes', 'POST', '/notes', { text: 'Not recorded' });
    expect(await call('notes', 'GET', '/notes')).toHaveLength(1);

    await lifecycle.enable('audit-trail');
    expect(await call('audit-trail', 'GET', '/entries')).toEqual([]);
  });

  it('records a note once, even when Audit trail was enabled twice', async () => {
    const { start, lifecycle, call } = await createTestHost();
    await start('notes');
    await start('audit-trail');
    await lifecycle.enable('audit-trail');

    await call('notes', 'POST', '/notes', { text: 'Once' });
    expect(await call('audit-trail', 'GET', '/entries')).toHaveLength(1);
  });

  it('refuses an empty note', async () => {
    const { start, call } = await createTestHost();
    await start('notes');
    await expect(call('notes', 'POST', '/notes', { text: ' ' })).rejects.toMatchObject({
      status: 400,
      code: 'NOTE_EMPTY',
    });
  });
});

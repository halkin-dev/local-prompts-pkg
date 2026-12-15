import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const hooks = {
  claude: { event: 'UserPromptSubmit', output: '' },
  codex: { event: 'UserPromptSubmit', output: '' },
  cursor: { event: 'beforeSubmitPrompt', output: '{"continue":true}\n' },
  gemini: { event: 'BeforeAgent', output: '{}\n' },
};

test('packaged hooks capture prompts through the installed CLI', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'local-prompts-pkg-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, LOCAL_PROMPTS_DB: join(cwd, 'prompts.db') };
  const options = { cwd, env, encoding: 'utf8' };
  const messages = new Map();

  for (const [client, { event, output }] of Object.entries(hooks)) {
    const config = new URL(`../plugins/${client}/hooks/hooks.json`, import.meta.url);
    const [registration] = JSON.parse(readFileSync(config, 'utf8')).hooks[event];
    const { command } = client === 'cursor' ? registration : registration.hooks[0];
    const prompt = `  ${client}\nSample prompt\n`;
    messages.set(client, prompt);

    const result = spawnSync(command, { ...options, shell: true, input: JSON.stringify({ prompt }) });
    assert.equal(result.status, 0, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, output);
  }

  const result = spawnSync('local-prompts', ['list', '--json'], options);
  assert.equal(result.status, 0, result.error?.message ?? result.stderr);
  const entries = JSON.parse(result.stdout);
  assert.equal(entries.length, messages.size);
  for (const [client, prompt] of messages) {
    assert.equal(entries.find(({ labels }) => labels.includes(client))?.message, prompt);
  }
});

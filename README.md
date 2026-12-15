# Local Prompts agent plugins

The packages in `plugins/` register prompt-submission hooks for Codex, Claude Code, Cursor, and Gemini CLI. Each hook passes the agent's original payload to the installed Local Prompts CLI. Prompts are stored verbatim in the same local library the desktop app uses, `~/.local-prompts/prompts.db` by default.

## Install the CLI

Use the CLI from the [Local Prompts desktop installer](https://github.com/halkin-dev/local-prompts/releases) or [build and install it separately](https://github.com/halkin-dev/local-prompts/blob/main/docs/hooks.md#locate-the-cli). Put the directory containing the executable on the agent's `PATH` and check `local-prompts --version`. If you ran `pnpm cli:install` in the Local Prompts app checkout, the directory is `~/.local/bin`. An editor launched from a desktop shortcut may use a different `PATH` than your terminal. Restart the agent after changing its environment. To pin an absolute executable path, use the [manual hook configuration](https://github.com/halkin-dev/local-prompts/blob/main/docs/hooks.md#configure-the-hooks).

## Install a package

Run local commands from the repository root. If you already configured a manual hook for this agent, remove that entry before enabling the plugin so each prompt is captured once.

| Agent | Package | Setup |
| --- | --- | --- |
| Codex | [`plugins/codex`](plugins/codex) | Run `codex plugin marketplace add .`, then `codex plugin add local-prompts@local-prompts` or install Local Prompts from the plugin browser. Review and trust the hook in Codex with `/hooks`. [Codex plugin packaging](https://developers.openai.com/plugins/build/plugins) · [Codex hooks](https://developers.openai.com/codex/hooks) |
| Claude Code | [`plugins/claude`](plugins/claude) | For a test session, run `claude --plugin-dir ./plugins/claude`. To install from the local checkout, run `claude plugin marketplace add .` and `claude plugin install local-prompts@local-prompts`. [Claude Code marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace) |
| Cursor | [`plugins/cursor`](plugins/cursor) | Copy the contents of the package, including `.cursor-plugin/`, to `~/.cursor/plugins/local/local-prompts/`. Reload the editor and check **Customize** for Local Prompts. [Cursor plugins](https://cursor.com/docs/plugins) |
| Gemini CLI | [`plugins/gemini`](plugins/gemini) | Run `gemini extensions install ./plugins/gemini`, approve the folder and extension when prompted, and restart Gemini CLI. For development, use `gemini extensions link ./plugins/gemini` to pick up edits from the checkout. [Gemini CLI extensions](https://geminicli.com/docs/extensions/reference/) |

Submit a test prompt in a new agent session and run `local-prompts list --json`. Check that the message appears once with the expected agent label.

## Share the packages

- Codex and Claude Code have marketplace catalogs at [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json) and [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json). Once the catalogs are available on GitHub, use `halkin-dev/local-prompts-pkg` in place of `.` in the marketplace commands.
- Cursor has a [`.cursor-plugin/marketplace.json`](.cursor-plugin/marketplace.json) catalog for repository submissions. To share directly, distribute the `plugins/cursor` directory for local installation. [Cursor plugin reference](https://cursor.com/docs/reference/plugins)
- Gemini CLI users can install from a checkout. For GitHub Releases distribution, package the contents of `plugins/gemini` as a release asset with `gemini-extension.json` at the archive root. [Gemini CLI extension releases](https://geminicli.com/docs/extensions/releasing/)

For a self-contained, platform-specific package, place the target-matched CLI under the package's `bin/` directory and set the hook command to its quoted absolute path using the corresponding plugin root variable. Use `${PLUGIN_ROOT}` for Codex, `${CLAUDE_PLUGIN_ROOT}` for Claude Code, `${CURSOR_PLUGIN_ROOT}` for Cursor, and `${extensionPath}` for Gemini CLI. Preserve the executable bit on Unix and use the `.exe` suffix and the host's command syntax on Windows.

## Extend the scaffold

Each package owns its manifest and `hooks/hooks.json`. Keep prompt parsing and persistence in the Rust CLI. To add an agent, find its prompt-submission event, implement and test its input and output contract in the Local Prompts CLI, and register the command in a new package under `plugins/`. Add a catalog entry where the agent supports one.

With `local-prompts` on `PATH`, run `node --test tests/hooks.test.mjs` to check the packaged commands against a temporary library.

When there is a skill to share, keep its source in `plugins/skills/<skill-name>/SKILL.md` and ship the skill directory under `skills/` inside each package that uses it. A packaged skill must resolve inside the installed package.

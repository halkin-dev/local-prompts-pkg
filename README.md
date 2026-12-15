# Local Prompts agent plugins

The packages in `plugins/` register hooks for Codex, Claude Code, Cursor, and Gemini CLI. Each hook passes the agent's original payload to the installed Local Prompts CLI. The CLI stores prompts verbatim, adds reported models as prompt labels, and counts skill uses it observes. It writes to the same local library the desktop app uses, `~/.local-prompts/prompts.db` by default.

## Install the CLI

Use the CLI from the [Local Prompts desktop installer](https://github.com/halkin-dev/local-prompts/releases) or [build and install it separately](https://github.com/halkin-dev/local-prompts/blob/main/docs/hooks.md#locate-the-cli). Put the directory containing the executable on the agent's `PATH` and check `local-prompts --version`. If you ran `pnpm cli:install` in the Local Prompts app checkout, the directory is `~/.local/bin`. An editor launched from a desktop shortcut may use a different `PATH` than your terminal. Restart the agent after changing its environment. To pin an absolute executable path, use the [manual hook configuration](https://github.com/halkin-dev/local-prompts/blob/main/docs/hooks.md#configure-the-hooks).

Install a CLI build that supports model labels and skill events before enabling these hook definitions. If your installer predates that support, build the CLI from a Local Prompts checkout that includes it. Older builds can save Claude Code's expanded slash commands as extra prompts.

## Install a package

Run local commands from the repository root. If you already configured Local Prompts hooks manually for this agent, remove those registrations before enabling the plugin so each event is captured once.

| Agent | Package | Setup |
| --- | --- | --- |
| Codex | [`plugins/codex`](plugins/codex) | Run `codex plugin marketplace add .`, then `codex plugin add local-prompts@local-prompts` or install Local Prompts from the plugin browser. Review and trust the hook in Codex with `/hooks`. [Codex plugin packaging](https://developers.openai.com/plugins/build/plugins) · [Codex hooks](https://developers.openai.com/codex/hooks) |
| Claude Code | [`plugins/claude`](plugins/claude) | For a test session, run `claude --plugin-dir ./plugins/claude`. To install from the local checkout, run `claude plugin marketplace add .` and `claude plugin install local-prompts@local-prompts`. [Claude Code marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace) |
| Cursor | [`plugins/cursor`](plugins/cursor) | Copy the contents of the package, including `.cursor-plugin/`, to `~/.cursor/plugins/local/local-prompts/`. Reload the editor and check **Customize** for Local Prompts. [Cursor plugins](https://cursor.com/docs/plugins) |
| Gemini CLI | [`plugins/gemini`](plugins/gemini) | Run `gemini extensions install ./plugins/gemini`, approve the folder and extension when prompted, and restart Gemini CLI. For development, use `gemini extensions link ./plugins/gemini` to pick up edits from the checkout. [Gemini CLI extensions](https://geminicli.com/docs/extensions/reference/) |

Submit a test prompt in a new agent session and run `local-prompts list --json`. Check that the message appears once with the expected agent label and a model label when the client reports one. To check skill tracking, activate a skill in Claude Code or Gemini CLI, or have Cursor read a `SKILL.md` from a recognized skill directory. Refresh the desktop app's Skills view and check the count.

Claude Code uses the selected session model and requires version 2.1.251 or later to track model switches. Gemini CLI uses the first model reported for the prompt. Codex supplies the active model with the prompt. Skill counts depend on the hook events the client emits. For Grok Build, use the [manual hook configuration](https://github.com/halkin-dev/local-prompts/blob/main/docs/hooks.md#grok-build).

## Share the packages

- Codex and Claude Code have marketplace catalogs at [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json) and [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json). Once the catalogs are available on GitHub, use `halkin-dev/local-prompts-pkg` in place of `.` in the marketplace commands.
- Cursor has a [`.cursor-plugin/marketplace.json`](.cursor-plugin/marketplace.json) catalog for repository submissions. To share directly, distribute the `plugins/cursor` directory for local installation. [Cursor plugin reference](https://cursor.com/docs/reference/plugins)
- Gemini CLI users can install from a checkout. For GitHub Releases distribution, package the contents of `plugins/gemini` as a release asset with `gemini-extension.json` at the archive root. [Gemini CLI extension releases](https://geminicli.com/docs/extensions/releasing/)

For a self-contained, platform-specific package, place the target-matched CLI under the package's `bin/` directory and set the hook command to its quoted absolute path using the corresponding plugin root variable. Use `${PLUGIN_ROOT}` for Codex, `${CLAUDE_PLUGIN_ROOT}` for Claude Code, `${CURSOR_PLUGIN_ROOT}` for Cursor, and `${extensionPath}` for Gemini CLI. Preserve the executable bit on Unix and use the `.exe` suffix and the host's command syntax on Windows.

## Extend the scaffold

Each package owns its manifest and `hooks/hooks.json`. Keep prompt parsing and persistence in the Rust CLI. To add an agent, find its prompt-submission event, implement and test its input and output contract in the Local Prompts CLI, and register the command in a new package under `plugins/`. Add a catalog entry where the agent supports one.

With the updated `local-prompts` on `PATH`, run `node --test tests/hooks.test.mjs` using Node.js 22.13 or later to check prompt capture, model labels, and skill counts against temporary libraries.

When there is a skill to share, keep its source in `plugins/skills/<skill-name>/SKILL.md` and ship the skill directory under `skills/` inside each package that uses it. A packaged skill must resolve inside the installed package.

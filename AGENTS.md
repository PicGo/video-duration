# AGENTS

This file is for future AI-assisted development (Codex, etc.).

## Project overview
- Package name: `@picgo/video-duration` (CLI binary is `video-duration`).
- Purpose: zero-dependency video duration sniffer for Node.js (no FFmpeg or external binaries).
- Public API: `getVideoDuration(filePath)` returns `{ duration, size }`.
- CLI: `video-duration <file>` prints `duration: <n>s` and `size: <bytes>`.

## Structure
- `src/index.ts`: format detection and main API.
- `src/parser/`: format-specific parsers (mp4/mov, mkv/webm, avi, wmv).
- `src/utils.ts`: shared helpers.
- `src/cli.ts`: CLI entrypoint.
- `tests/`: vitest tests and video fixtures (expected duration is floored to seconds).

## Package manager
- Use `pnpm` (pnpm-lock.yaml is present).
- Do not edit dependency versions without running `pnpm install`.
- If pnpm install fails due to no TTY, retry with `CI=true pnpm install`.
- If network errors occur during pnpm/yarn commands, retry before escalating.

## Build and test
- `pnpm test`
- `pnpm run typecheck`
- `pnpm run build`

## Build/CLI notes
- `tsdown.config.ts` includes `src/index.ts` and `src/cli.ts` as entries.
- CLI shebang is injected via `tsdown` banner; keep `bin` pointing to `dist/cli.cjs`.

## Style
- TypeScript ESM (`type: module`), semicolons.
- Keep comments concise and in English.
- No FFmpeg usage or new runtime dependencies unless explicitly requested.

## Tooling policy
- If a command fails due to insufficient permissions, request approval before retrying.

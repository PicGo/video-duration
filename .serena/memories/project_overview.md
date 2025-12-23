# Project Overview

## Purpose
Zero-dependency video duration sniffer for Node.js without FFmpeg. Provides a `getVideoDuration` API that inspects container headers/tails to infer duration.

## Tech Stack
- TypeScript (ESM, strict)
- Build: tsdown
- Tests: vitest
- Package manager: pnpm (pnpm-lock.yaml present)

## Structure
- `src/index.ts`: main API and format detection
- `src/parser/`: format-specific parsers (mp4/mov, mkv/webm, avi, wmv)
- `src/utils.ts`: shared helpers
- `tests/`: vitest tests and sample video fixtures

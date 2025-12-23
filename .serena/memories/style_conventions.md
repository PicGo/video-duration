# Style and Conventions

- TypeScript with ESM modules (`type: module`).
- Strict compiler settings (`strict`, `noUnusedLocals`, `isolatedModules`).
- Semi-colon usage is consistent in source files.
- Functions are small and explicit; comments explain parsing logic and byte offsets.
- Prefer helper utilities in `src/utils.ts` and format-specific modules in `src/parser/`.
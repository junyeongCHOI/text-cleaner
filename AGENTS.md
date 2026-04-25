# AGENTS.md

Guidance for coding agents working on `text-cleaner`.

## Project Overview

`text-cleaner` is a small ESM TypeScript package. Its public API lives in `index.ts`:

- `clean(src: string): string`

The package normalizes text by removing invisible formatting characters, trimming line-end whitespace, normalizing CRLF to LF, converting common typographic punctuation, and filtering unsupported characters while preserving multilingual letters and emoji.

## Working Rules

- Keep the public API small. Do not add new exports unless the user asks for them.
- Preserve `clean()` as the only public API unless the user asks otherwise.
- Keep regexes and replacement maps at module scope so they are created once.
- Add or update tests before changing behavior.
- Cover edge cases when changing normalization rules: empty input, multilingual text, invisible characters, CRLF, trailing whitespace, unsupported controls, and idempotency.
- Do not commit generated `.tmp` output.
- Keep the package dependency surface small. Avoid adding dependencies unless there is a clear need.

## Commands

Preferred verification commands:

```sh
./node_modules/.bin/tsc --outDir .tmp/test
node --test .tmp/test/index.test.js
```

If `npm` is available:

```sh
npm test
```

The project has previously run in environments where `npm` was not on `PATH`, while `node` and `./node_modules/.bin/tsc` were available. Use the direct commands above when needed.

## Test Structure

- Tests are written in `index.test.ts`.
- Tests import `./index.js` because `module` is `nodenext` and compiled ESM uses `.js` import paths.
- Tests are compiled to `.tmp/test` before running with Node's built-in test runner.
- `test-env.d.ts` provides minimal local type declarations for `node:test` and `node:assert/strict`; do not replace it with `@types/node` unless the user wants that dependency.

## Style

- Use strict TypeScript.
- Keep names short but clear.
- Prefer behavior-focused tests over implementation-focused tests.
- Keep comments rare and only add them when they clarify non-obvious normalization behavior.
- Use ASCII in source files unless a test or normalization rule specifically needs Unicode fixtures.

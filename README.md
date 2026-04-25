# text-cleaner

Small TypeScript utility for normalizing copied text into a safer, cleaner form.

## What It Does

`text-cleaner` exports one function:

- `clean(src)`: returns cleaned text.

The cleaner:

- Removes invisible formatting characters such as zero-width spaces, BOM, soft hyphen, bidi control marks, and similar ignorable symbols.
- Trims trailing horizontal whitespace on each line.
- Normalizes CRLF line endings to LF.
- Converts non-breaking spaces to regular spaces.
- Normalizes common typographic punctuation:
  - em/en dashes to `-`
  - curly and guillemet quotes to straight quotes
  - ellipsis to `...`
- Preserves supported multilingual letters, diacritics, digits, common punctuation, spaces, newlines, and emoji.
- Removes unsupported control or symbol characters.

## Usage

```ts
import { clean } from "text-cleaner";

const input = "“Hello”—world…\u200B  \r\n";

clean(input);
// => "\"Hello\"-world...\n"
```

## API

### `clean(src: string): string`

Returns the normalized text.

```ts
clean("a\u200Bb\uFEFFc");
// => "abc"
```

## Development

This package is ESM TypeScript.

```sh
./node_modules/.bin/tsc --outDir .tmp/test
node --test .tmp/test/index.test.js
```

If `npm` is available in your shell:

```sh
npm test
```

Test output is compiled into `.tmp/test`, which is ignored by git.

## Files

- `index.ts`: public API and text normalization implementation.
- `index.test.ts`: Node test runner tests, compiled before execution.
- `test-env.d.ts`: minimal local declarations for Node built-ins used by tests.
- `tsconfig.json`: strict TypeScript configuration.

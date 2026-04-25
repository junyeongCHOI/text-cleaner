/// <reference path="./test-env.d.ts" />

import assert from "node:assert/strict";
import { describe, test } from "node:test";

import * as cleaner from "./index.js";
import { clean } from "./index.js";

const DROP_CHARS = [
  "\u00AD",
  "\u180E",
  "\u200B",
  "\u200C",
  "\u200D",
  "\u200E",
  "\u200F",
  "\u202A",
  "\u202B",
  "\u202C",
  "\u202D",
  "\u202E",
  "\u2060",
  "\u2066",
  "\u2067",
  "\u2068",
  "\u2069",
  "\uFEFF",
] as const;

const CLEAN_FIXTURES = [
  "",
  "Hello, world!\n123 🙂",
  '"Hello"-world... \'ok\'',
  "Café 한글 日本語 العربية Здравствуйте",
  "a\nb\n",
  "  leading and  internal  spaces",
] as const;

describe("clean", () => {
  test("exports only clean", () => {
    assert.deepEqual(Object.keys(cleaner), ["clean"]);
  });

  test("returns an empty string for an empty input", () => {
    assert.equal(clean(""), "");
  });

  test("returns unchanged text when input is already allowed", () => {
    assert.equal(clean("Hello, world!\n123 🙂"), "Hello, world!\n123 🙂");
  });

  test("preserves supported multilingual letters and diacritics", () => {
    const text = "Café 한글 日本語 العربية Здравствуйте";

    assert.equal(clean(text), text);
  });

  test("removes decomposed combining diacritics", () => {
    assert.equal(clean("Cafe\u0301"), "Cafe");
  });

  test("does not reattach combining diacritics across removed invisible characters", () => {
    assert.equal(clean("Cafe\u200B\u0301"), "Cafe");
  });

  test("removes unattached combining diacritics", () => {
    assert.equal(clean("\u0301"), "");
  });

  test("does not reattach combining diacritics across unsupported survivors", () => {
    assert.equal(clean("Cafe\t\u0301"), "Cafe");
  });

  test("normalizes punctuation variants", () => {
    assert.equal(clean("“Hello”—world… ‘ok’"), '"Hello"-world... \'ok\'');
  });

  test("normalizes non-breaking spaces", () => {
    assert.equal(clean("a\u00A0b"), "a b");
  });

  test("removes invisible formatting characters", () => {
    assert.equal(clean("a\u200Bb\uFEFFc\u00ADd"), "abcd");
  });

  test("removes every explicit invisible formatting character", () => {
    assert.equal(clean(`a${DROP_CHARS.join("")}b`), "ab");
  });

  test("trims trailing horizontal whitespace on each line", () => {
    assert.equal(clean("a  \nb\t\nc"), "a\nb\nc");
  });

  test("trims trailing horizontal whitespace at end of input", () => {
    assert.equal(clean("abc \t\f"), "abc");
  });

  test("keeps leading and internal spaces", () => {
    assert.equal(clean("  a  b"), "  a  b");
  });

  test("removes unsupported characters after normalization", () => {
    assert.equal(clean("a\u0000b\u{1F642}c"), "ab🙂c");
  });

  test("removes unsupported internal control whitespace", () => {
    assert.equal(clean("a\tb\x0Bc\fd"), "abcd");
  });

  test("removes all characters when input contains only removed characters", () => {
    assert.equal(clean("\u200B\uFEFF\u00AD\u0000"), "");
  });

  test("normalizes every supported single-character replacement", () => {
    const cases: readonly [input: string, output: string][] = [
      ["\u00A0", " "],
      ["—", "-"],
      ["–", "-"],
      ["“", '"'],
      ["”", '"'],
      ["«", '"'],
      ["»", '"'],
      ["„", '"'],
      ["‘", "'"],
      ["’", "'"],
      ["ʼ", "'"],
      ["…", "..."],
    ];

    for (const [input, output] of cases) {
      assert.equal(clean(input), output);
    }
  });

  test("trims trailing horizontal whitespace before CRLF line endings", () => {
    assert.equal(clean("a  \r\nb\t\r\n"), "a\nb\n");
  });

  test("is idempotent after the first cleanup", () => {
    const cleaned = clean("“A”\u00A0—\u200B B…  \n\u0000");

    assert.equal(clean(cleaned), cleaned);
  });

  test("is idempotent for representative clean fixtures", () => {
    for (const fixture of CLEAN_FIXTURES) {
      assert.equal(clean(fixture), fixture);
    }
  });
});

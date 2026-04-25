import { Constants, replaceNotMatching } from "regexp-i18n";

// 최종 결과에 남길 문자 범위입니다.
const LETTER = `[${Constants.LETTERS}][${Constants.DIACRITICS}]?`;
const IGNORABLE = `[${Constants.IGNORABLE_SYMBOLS}]`;
const BASIC = `[0-9~\`?!@#№$€£%^&*()_\\-+={}\\[\\]\\\\ \n<>/.,:;"'|]`;
const KEEP_RE = `(${LETTER}|${IGNORABLE}|${BASIC}|\\p{Emoji})`;

// 제거할 보이지 않는 문자와 줄 끝 공백입니다.
const DROP = `${Constants.IGNORABLE_SYMBOLS}\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF`;
const SWAP_CHARS = "\u00A0—–“”«»„‘’ʼ…";
const TRAIL = `(?:[ \t\x0B\f]|[${DROP}])+(?=\\r?\\n|\\r?$)`;

// 1차 정리: 제거 대상, CR, 치환 대상 문자를 한 번에 처리합니다.
const CLEAN_RE = new RegExp(`${TRAIL}|[${DROP}]|\\r|[${SWAP_CHARS}]`, "gu");

// ASCII에 가까운 문자로 치환할 문자들입니다.
const SWAP: Record<string, string> = {
  "\u00A0": " ",
  "—": "-",
  "–": "-",
  "“": '"',
  "”": '"',
  "«": '"',
  "»": '"',
  "„": '"',
  "‘": "'",
  "’": "'",
  "ʼ": "'",
  "…": "...",
};

export function clean(src: string): string {
  return keep(src.replace(CLEAN_RE, swap));
}

// 2차 정리: 허용 범위 밖의 문자를 제거합니다.
function keep(src: string): string {
  return replaceNotMatching(KEEP_RE, "", src);
}

function swap(char: string): string {
  return SWAP[char] ?? "";
}

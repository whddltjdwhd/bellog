const JSX_TAG = /<\/[A-Za-z][\w.]*>|<\/>|\/>/;

/**
 * Notion에는 타입이 있는 코드도 JavaScript로 적힌 경우가 많다.
 * JavaScript 문법은 TypeScript에 포함되므로 모두 TypeScript로 읽는다.
 */
export function resolveCodeLanguage(
  language: string | undefined,
  source: string
): string {
  const isScript =
    !language || ["javascript", "typescript"].includes(language.toLowerCase());

  if (!isScript) return language;
  return JSX_TAG.test(source) ? "tsx" : "typescript";
}

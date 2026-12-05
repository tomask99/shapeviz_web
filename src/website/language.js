export const supportedLanguages = ['sk', 'en'];
export function preferredLanguage(headers = {}) {
  const saved = /(?:^|;\s*)sv_language=(sk|en)(?:;|$)/.exec(headers.cookie || '')?.[1];
  return saved || 'en';
}

export function biosText(locale?: string) {
  return (zh: string, en: string) => (locale === "en" ? en : zh);
}

export function publicAssetUrl(path: string): string {
  if (/^(?:https?:|blob:|data:)/i.test(path)) return path
  const relativePath = path.replace(/^\/+/, '')
  return new URL(`${import.meta.env.BASE_URL}${relativePath}`, document.baseURI).href
}

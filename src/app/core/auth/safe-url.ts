/** Solo acepta rutas internas como "/emails?category=Spam". */
export function safeReturnUrl(url: string | null | undefined, fallback = '/dashboard'): string {
  if (!url || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) {
    return fallback;
  }
  return url;
}
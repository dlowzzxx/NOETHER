// The site can live at the top of a domain or in a folder of one, as on GitHub Pages (/NOETHER).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The full address of a page, picture or data file on this site. */
export function sitePath(path: string): string {
  if (!BASE || !path.startsWith("/")) return path;
  const [, page = "/", rest = ""] = /^([^?#]*)(.*)$/u.exec(path) ?? [];
  // Pages are folders there, so the closing slash saves a redirect. Files keep their name.
  return `${BASE}${page.endsWith("/") || /\.\w+$/u.test(page) ? page : `${page}/`}${rest}`;
}

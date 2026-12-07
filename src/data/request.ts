/* "Request this product" (기획서2 S-4-3, 계획 D3).
 * The Google Form does not exist yet (기획서2 §10). Until it does, the button opens a temporary in-app screen.
 * When it exists, put its pre-filled link here with {q} where the search term goes, e.g.
 * https://docs.google.com/forms/d/e/<id>/viewform?usp=pp_url&entry.<field>={q} */
export const REQUEST_FORM_URL = '';

/** The form link with the search term filled in, or null when there is no form yet. */
export function requestFormUrl(q: string, base: string = REQUEST_FORM_URL): string | null {
  if (!base) return null;
  return base.replace('{q}', encodeURIComponent(q.trim()));
}

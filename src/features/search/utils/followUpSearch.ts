/**
 * URL building for follow-up (refinement) searches on the results page.
 *
 * Refined queries are always full queries rebuilt from the original (`oq`),
 * so `q` is set verbatim — never appended to. `oq` is frozen to the first
 * query of the session so every later refinement anchors to it.
 */

export interface FollowUpSearchTarget {
  q: string;
  mode: string;
  /** Backend session token (`st`) — carried so multi-turn context merges. */
  st?: string;
  /** URI-encoded JSON vehicle context; omitting it drops any stale context. */
  vc?: string;
}

export function buildFollowUpSearchParams(
  current: URLSearchParams,
  next: FollowUpSearchTarget,
): URLSearchParams {
  const params = new URLSearchParams(current.toString());
  const originalQ = current.get('oq') || current.get('q') || next.q;

  params.set('q', next.q);
  params.set('oq', originalQ);
  params.set('mode', next.mode);
  if (next.st) params.set('st', next.st);
  // A text refinement invalidates any previously settled vehicle; only an
  // explicit pick re-establishes vc.
  if (next.vc) params.set('vc', next.vc);
  else params.delete('vc');

  return params;
}

import { buildFollowUpSearchParams } from '../followUpSearch';

// Regression tests for the runaway refinement URL: repeated picks of the same
// variant must never grow q, and oq must stay frozen to the first query.
describe('buildFollowUpSearchParams', () => {
  it('sets q verbatim and freezes oq to the current query on the first refinement', () => {
    const current = new URLSearchParams('q=Bmw+3+series&mode=semantic');
    const params = buildFollowUpSearchParams(current, {
      q: 'Bmw 3 series Bmw 3 (E30) 315',
      mode: 'semantic',
      st: 'smart-abc-123',
    });

    expect(params.get('q')).toBe('Bmw 3 series Bmw 3 (E30) 315');
    expect(params.get('oq')).toBe('Bmw 3 series');
    expect(params.get('mode')).toBe('semantic');
    expect(params.get('st')).toBe('smart-abc-123');
  });

  it('is idempotent: re-applying the same refined query does not grow q', () => {
    const first = buildFollowUpSearchParams(
      new URLSearchParams('q=Bmw+3+series&mode=semantic'),
      { q: 'Bmw 3 series Bmw 3 (E30) 315', mode: 'semantic', st: 'smart-abc-123' },
    );
    const second = buildFollowUpSearchParams(first, {
      q: 'Bmw 3 series Bmw 3 (E30) 315',
      mode: 'semantic',
      st: 'smart-abc-123',
    });

    expect(second.get('q')).toBe('Bmw 3 series Bmw 3 (E30) 315');
    expect(second.get('oq')).toBe('Bmw 3 series');
  });

  it('preserves an existing oq instead of overwriting it', () => {
    const current = new URLSearchParams(
      'q=Bmw+3+series+Bmw+3+%28E30%29+315&oq=Bmw+3+series&mode=semantic&st=smart-abc-123',
    );
    const params = buildFollowUpSearchParams(current, {
      q: 'Bmw 3 series Bmw 3 (E21) 315',
      mode: 'semantic',
      st: 'smart-abc-123',
    });

    expect(params.get('q')).toBe('Bmw 3 series Bmw 3 (E21) 315');
    expect(params.get('oq')).toBe('Bmw 3 series');
  });

  it('sets vc when provided and drops a stale vc otherwise', () => {
    const current = new URLSearchParams('q=Bmw+3+series&mode=semantic&vc=%7B%22ktypeId%22%3A1%7D');
    const withVc = buildFollowUpSearchParams(current, {
      q: 'Bmw 3 series',
      mode: 'semantic',
      st: 'smart-abc-123',
      vc: '%7B%22linkageTargetId%22%3A6146%7D',
    });
    expect(withVc.get('vc')).toBe('%7B%22linkageTargetId%22%3A6146%7D');

    const withoutVc = buildFollowUpSearchParams(current, {
      q: 'Bmw 3 series Bmw 3 (E30) 315',
      mode: 'semantic',
      st: 'smart-abc-123',
    });
    expect(withoutVc.get('vc')).toBeNull();
  });
});

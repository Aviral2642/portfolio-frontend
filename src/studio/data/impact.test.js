import {reviews} from './reviews';
import {findings, findingById} from './findings';
import {citations, contributions, coverage, flagship, longLived, outcomes, proxyAdvisory, xgboost} from './impact';

describe('research highlights', () => {
  it('keeps the flagship and paired cases tied to their public records', () => {
    const story = findingById(flagship.id);
    expect(story.product).toBe('Langflow');
    const sources = [...story.press, ...story.timeline].map(link => link.url);
    for (const chapter of flagship.chapters) expect(sources).toContain(chapter.url);
    expect(longLived.map(c => [c.name, c.age])).toEqual([['Samba', 11], ['PHP-FPM', 10]]);
    for (const c of longLived) {
      const f = findingById(c.id);
      expect(c.score).toBe(f.score + ' ' + f.severity);
      expect(new URL(c.href).protocol).toBe('https:');
    }
    expect(proxyAdvisory.id).toMatch(/^GHSA-/);
    expect(findingById('CVE-2026-162896').evidence.map(e => e.url)).toContain(proxyAdvisory.url);
  });

  it('plots only sources included in the corresponding case coverage', () => {
    expect(new Set(coverage.map(c => c.place)).size).toBe(coverage.length);
    for (const c of coverage) {
      expect(Math.abs(c.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lon)).toBeLessThanOrEqual(180);
      expect(findingById(c.id).press.map(p => p.url), c.place).toContain(c.url);
    }
  });

  it('links the homepage evidence to HTTPS pages and preserves named credits', () => {
    for (const item of [...citations, ...contributions, ...coverage, ...outcomes, ...flagship.chapters, proxyAdvisory]) {
      expect(new URL(item.url).protocol).toBe('https:');
    }
    expect(new Set(citations.map(c => c.url)).size).toBe(citations.length);
    for (const c of citations) {
      if (c.group === 'Quoted') {
        expect(c.speaker).toBe('Aviral Srivastava');
        expect(c.quote.length).toBeGreaterThan(20);
      } else {
        expect(c.speaker).toBeUndefined();
        expect(c.quote).toContain('Aviral Srivastava');
      }
    }
    const coverageURLs = new Set(findings.flatMap(f => (f.press ?? []).map(p => p.url)));
    for (const c of citations.filter(c => c.group === 'Named coverage')) {
      expect(coverageURLs.has(c.url), c.source).toBe(true);
    }
  });

  it('links the XGBoost documentation and loader change to the same release', () => {
    expect(contributions).toContain(xgboost);
    expect(xgboost.url).toMatch(/xgboost.*security.html$/);
    expect(xgboost.issue).toContain('dmlc/xgboost/issues/12102');
    expect(xgboost.merge).toContain('dmlc/xgboost/pull/12113');
    expect(xgboost.loader).toContain('/v3.3.0/');
    expect(xgboost.release).toContain('/changes/v3.3.0.html');
  });
});

describe('patch reviews', () => {
  it('gives every case three distinct checks and a citation from the case', () => {
    expect(Object.keys(reviews).sort()).toEqual(findings.map(f => f.id).sort());
    for (const f of findings) {
      const r = reviews[f.id];
      expect(f.evidence.map(e => e.url)).toContain(r.source);
      expect(r.checks).toHaveLength(3);
      expect(new Set(r.checks.map(c => c.name)).size).toBe(3);
      for (const c of r.checks) {
        for (const field of ['input', 'expected', 'why', 'assertion']) expect(c[field].length).toBeGreaterThan(12);
      }
    }
  });
});

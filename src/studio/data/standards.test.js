import {subcategories, relationships, risks} from './olir';
import {releases} from './longLivedReleases';
import {longLived} from './impact';

describe('OLIR 198', () => {
  it('preserves the workbook relationships, strength and category totals', () => {
    expect(relationships).toHaveLength(169);
    expect(new Set(relationships.map(r => r.code + r.risk)).size).toBe(169);
    expect(new Set(relationships.map(r => r.code))).toEqual(new Set(Object.keys(subcategories)));
    expect(Object.keys(subcategories)).toHaveLength(77);
    expect(Object.keys(risks).map(key => relationships.filter(r => r.risk === key).length))
      .toEqual([28,25,26,31,8,16,5,6,8,16]);
    expect(['GV','ID','PR','DE','RS','RC'].map(key => relationships.filter(r => r.group === key).length))
      .toEqual([30,38,47,23,23,8]);
    expect(relationships.every(r => r.strength >= 0 && r.strength <= 10)).toBe(true);
    expect(relationships.filter(r => r.relation !== 'superset of')).toEqual([
      {code:'PR.AA-05', risk:'LLM06', strength:7, group:'PR', relation:'intersects with'},
      {code:'PR.PS-06', risk:'LLM01', strength:6, group:'PR', relation:'intersects with'},
    ]);
  });
});

describe('release history', () => {
  it('pairs source-linked releases from both projects through their published fixes', () => {
    expect(releases).toHaveLength(12);
    releases.forEach(({year, samba, php}, i) => {
      expect(year).toBe(2015+i);
      expect(new URL(samba.url).hostname).toBe('www.samba.org');
      expect(new URL(php.url).hostname).toBe('www.php.net');
      expect(samba.url).toContain(samba.version);
      expect(php.url).toContain(php.date);
      for (const item of [samba,php]) expect(new Date(item.date).getUTCFullYear()).toBe(year);
    });
    expect(releases[0].samba.version).toBe('4.2.0');
    expect([releases.at(-1).samba.date, releases.at(-1).php.date]).toEqual(longLived.map(item => item.date));
  });
});

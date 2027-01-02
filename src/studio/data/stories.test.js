import {chapters, cactus, editions, march, clockStart, clockEnd, clockMinutes} from './stories';
import {findingById} from './findings';
import {research} from '../../data/research';
import {flagship, citations} from './impact';
import {media} from './media';

describe('portfolio chapters', () => {
  it('keeps the observed interval at the precision reported by Sysdig', () => {
    expect(clockMinutes).toBe(19 * 60 + 59);
    expect(clockStart + clockMinutes * 60000).toBe(clockEnd);
    expect(march.catalog).toContain(flagship.id);
    for (const key of ['schedule','session','catalog','record']) {
      expect(new URL(march[key]).protocol).toBe('https:');
    }
  });
  it('links the talk excerpts to ordered chapter marks inside the same recording', () => {
    expect(chapters.length).toBeGreaterThan(1);
    chapters.forEach(({url,seconds,stamp},i) => {
      expect(seconds).toBeGreaterThan(chapters[i-1]?.seconds ?? -1);
      expect(seconds).toBeLessThan(2609);
      expect(url).toBe(cactus + '&t=' + seconds + 's');
      const [m,s] = stamp.split(':').map(Number);
      expect(m * 60 + s).toBe(seconds);
    });
  });
  it('distinguishes the two Hacker News clippings and preserves the original speaker', () => {
    const thn = editions.filter(e => e.outlet === 'The Hacker News');
    expect(thn.map(e => e.subject)).toEqual(['Langflow', 'PHP-FPM']);
    expect(editions[0].subject).toBe('OAuth2 Proxy');
    expect(new Set(editions.map(e => e.url)).size).toBe(editions.length);
    for (const e of thn) {
      const excerpt = citations.find(c => c.url === e.url);
      expect(excerpt.speaker).toBe('Aviral Srivastava');
      expect(excerpt.label).toContain(e.subject);
      expect(e.quote).toBe('“' + excerpt.quote + '”');
    }
  });
  it('uses source-linked clippings and distinct publications with proper attribution', () => {
    const urls = new Set([...media,...citations].map(c=>c.url));
    for (const e of editions) {
      expect(new Date(e.date).toISOString().slice(0,10)).toBe(e.date);
      if (e.summary) {
        expect(findingById(e.caseId).press.map(p => p.url)).toContain(e.url);
        expect(e.quote).toBeUndefined();
      } else {
        expect(urls.has(e.url)).toBe(true);
        expect(e.quote+e.attribution).toContain('Aviral Srivastava');
      }
    }
    expect(new Set(research.map(r=>r.pdfUrl)).size).toBe(research.length);
    for (const paper of research) {
      expect(new URL(paper.pdfUrl).protocol).toBe('https:');
      expect(paper.authors).toContain('Aviral Srivastava');
      if (paper.status==='preprint') expect(paper.venue).toContain('preprint');
    }
  });
});

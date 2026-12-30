// Public dates, print editions and chapter marks also used by the static build.
export const march = {
  title: 'March 25, 2026',
  session: 'https://www.rsaconference.com/library/presentation/usa/2026/from-prompt-to-pager-preparing-for-ai-native-incidents-now',
  schedule: 'https://aws.amazon.com/events/rsac-2026/',
  catalog: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog?field_cve=CVE-2026-33017',
  record: 'https://cve.circl.lu/known-exploited-vulnerabilities-catalog/2fa65a53-4e12-4dfe-9c4e-6ae6df7c1897',
  stage: 'I spoke at RSA Conference in San Francisco about how security teams can prepare for incidents involving AI agents.',
  news: 'That same day, CISA added my Langflow finding to the Known Exploited Vulnerabilities catalog. Federal civilian agencies had until April 8 to act.',
};

// Sysdig incident timeline, at its published minute precision.
export const clockStart = Date.parse('2026-03-17T20:05Z');
export const clockEnd = Date.parse('2026-03-18T16:04Z');
export const clockMinutes = (clockEnd - clockStart) / 60000;

export const cactus = 'https://www.youtube.com/watch?v=pWSD9qMxxpU';
export const chapters = [
  [70, 'From chat to agents'],
  [1122, 'Authorizing writes'],
  [1528, 'Checking tool arguments'],
  [1947, 'Verifying plugins'],
  [2114, 'What the logs need to show'],
  [2325, 'Measuring agent security'],
  [2389, 'Evidence for incident response'],
  [2510, 'The first 60 days'],
].map(([seconds, title]) => ({
  seconds, title, url: cactus + '&t=' + seconds + 's',
  stamp: [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,'0')).join(':'),
}));

export const editions = [
  {
    outlet: 'The Hacker News', date: '2026-03-20', byline: 'Ravie Lakshmanan',
    title: 'Critical Langflow Flaw CVE-2026-33017 Triggers Attacks within 20 Hours of Disclosure',
    quote: "“You can't just add an auth requirement without breaking the entire public flows feature.”",
    attribution: 'Aviral Srivastava on why Langflow’s public workflows needed a different fix',
    subject: 'Langflow', ink: '#29389b',
    url: 'https://thehackernews.com/2026/03/critical-langflow-flaw-cve-2026-33017.html',
  },
  {
    outlet: 'Security Buzz', date: '2026-04-03', byline: 'Jeff Pike',
    title: 'AI Pipeline Code Flaw Exposes Patch Cycle Times',
    quote: '“This is about as bad as it gets for a web application”', attribution: 'Aviral Srivastava, quoted by Security Buzz',
    subject: 'AI infrastructure', ink: '#5033b2',
    url: 'https://securitybuzz.com/cybersecurity-news/ai-pipeline-code-flaw-exposes-patch-cycle-times/',
  },
  {
    outlet: 'The Hacker News', date: '2026-12-17', byline: 'Ravie Lakshmanan',
    title: 'To Me, My PHP Admins! Get Ready for a Critical Security Release Coming December 17',
    quote: '“…PHP-FPM interprets the leftover bytes as an entirely new FastCGI request.”',
    attribution: 'Aviral Srivastava on connection reuse in PHP-FPM',
    subject: 'PHP-FPM', ink: '#a82b16',
    url: 'https://thehackernews.com/2026/12/to-me-my-php-admins-get-ready-for.html',
  },
  {
    outlet: 'Help Net Security', date: '2026-03-27', byline: 'Security news',
    title: 'CISA sounds alarm on Langflow RCE, Trivy supply chain compromise after rapid exploitation',
    quote: '“Aviral Srivastava, the discoverer of CVE-2026-33017”', attribution: 'On my review of an earlier Langflow fix',
    subject: 'AI infrastructure', ink: '#135854',
    url: 'https://www.helpnetsecurity.com/2026/03/27/cve-2026-33017-cve-2026-33634-exploited/',
  },
  {
    outlet: 'Ubuntu', date: '2026-12-18', byline: 'USN-9885-1',
    title: 'Samba vulnerabilities',
    quote: '“Aviral Srivastava discovered that Samba incorrectly determined whether local RPC clients were connecting as root.”', attribution: 'Canonical security notice',
    subject: 'Identity', ink: '#953455',
    url: 'https://ubuntu.com/security/notices/USN-9885-1',
  },
];

import {editions} from './stories.js';
import {scholarProfile} from './media.js';

// Coordinates locate the organizations publishing these sources, not affected systems.
export const coverage = [
  {place: 'Sweden', lat: 59.33, lon: 18.07, id: 'CVE-2026-162896', product: 'OAuth2 Proxy', outlet: 'Valitron AB', detail: 'Valitron published a security bulletin on the affected OAuth2 Proxy routes and the fix in 7.15.5.', url: 'https://www.valitron.se/lang/en/news/2026-12-31-oauth2-proxy-cve-2026-162896/'},
  {place: 'Taiwan', lat: 25.03, lon: 121.56, id: 'CVE-2026-33017', product: 'Langflow', outlet: 'iThome', detail: 'Taiwanese technology publication iThome named me in its reporting on the discovery of the Langflow flaw.', url: 'https://www.ithome.com.tw/news/174606'},
  {place: 'California', lat: 38.58, lon: -121.49, id: 'CVE-2026-135115', product: 'Samba', outlet: 'Cal OES', detail: 'California’s Cybersecurity Integration Center included my local privilege escalation finding in its December Samba advisory.', url: 'https://www.caloes.ca.gov/wp-content/uploads/CSIC_Cyber_Advisory_Samba-Patches-Unauthenticated-Memory-Disclosure-in-svcctl-Service.pdf'},
  {place: 'Ghana', lat: 5.6, lon: -.19, id: 'CVE-2026-135115', product: 'Samba', outlet: 'GARNET CSIRT', detail: 'Ghana’s research and education network highlighted three Samba vulnerabilities for its members. My finding was one of them.', url: 'https://csirt.garnet.edu.gh/advisories/2026-021-samba-unauthenticated-password-hash-disclosure/'},
  {place: 'England', lat: 51.51, lon: -.13, id: 'CVE-2026-129289', product: 'PHP-FPM', outlet: 'NHS England', detail: 'NHS England listed my co-reported PHP-FPM finding in a critical update for health and care organizations.', url: 'https://digital.nhs.uk/cyber-alerts/2026/cc-4900'},
  {place: 'South Korea', lat: 37.56, lon: 126.98, id: 'CVE-2026-141404', product: 'Apache HTTP Server', outlet: 'KrCERT/CC', detail: 'Korea’s national response team included my HTTP/2 denial of service finding in its Apache security update.', url: 'https://www.krcert.or.kr/kr/bbs/view.do?bbsId=B0000133&categoryCode=&menuNo=205020&nttId=73326&pageIndex=4&searchCnd=1&searchWrd='},
  {place: 'Ireland', lat: 53.35, lon: -6.26, id: 'CVE-2026-129289', product: 'PHP-FPM', outlet: 'NCSC Ireland', detail: 'Ireland’s National Cyber Security Centre covered the PHP release that fixed the request smuggling issue I co-reported.', url: 'https://www.ncsc.gov.ie/pdfs/2611200238_Multiple_Critical_Vulnerabilities_PHP.pdf'},
  {place: 'Canada', lat: 43.66, lon: -79.4, id: 'CVE-2026-129289', product: 'PHP-FPM', outlet: 'University of Toronto', detail: 'The University of Toronto alerted its community to the PHP update, including the PHP-FPM request smuggling fix.', url: 'https://security.utoronto.ca/advisories/security-advisory-critical-php-security-release-session-engine-and-php-fpm-flaws/'},
];
export const sourceFor = place => coverage.find(c => c.place === place).url;

export const proxyAdvisory = {
  id: 'GHSA-63jm-59jj-478j', product: 'OAuth2 Proxy', score: 9.1, severity: 'Critical',
  title: 'Authentication bypass in path-based access rules',
  url: 'https://github.com/oauth2-proxy/oauth2-proxy/security/advisories/GHSA-63jm-59jj-478j',
};

export const xgboost = {
  name:'XGBoost',
  text:'My five reports on model loading, serialization and distributed training helped prompt XGBoost’s first dedicated security disclosure page.',
  detail:'My third report covered conflicting tree IDs during parallel loading. In the same pull request as the documentation, maintainers added a C++ check that each tree ID matches its position in the model. It shipped in 3.3.0.',
  url:'https://xgboost.readthedocs.io/en/latest/security.html',
  link:'Security disclosure page',
  issue:'https://github.com/dmlc/xgboost/issues/12102',
  merge:'https://github.com/dmlc/xgboost/pull/12113',
  release:'https://xgboost.readthedocs.io/en/stable/changes/v3.3.0.html',
  loader:'https://github.com/dmlc/xgboost/blob/v3.3.0/src/gbm/gbtree_model.cc#L100',
  article:'https://medium.com/@aviral23/i-found-5-security-vulnerabilities-in-xgboost-heres-what-happened-189327f97fbf',
};
export const contributions = [
  {name: 'NIST', label: 'OLIR catalog', text: 'NIST accepted my mapping of the OWASP Top 10 for LLM Applications to CSF 2.0 for its OLIR catalog. The final entry contains 169 relationships covering 77 of 106 subcategories.', url: 'https://csrc.nist.gov/projects/olir/informative-reference-catalog/details?referenceId=198', link: 'View mapping'},
  {name: 'SentencePiece', label: 'Google · C++', text: 'Google merged my patch to pass explicit key lengths to the tokenizer and check bounds when reading token data.', url: 'https://github.com/google/sentencepiece/pull/1207', link: 'Merged PR #1207'},
  {name: 'Kamailio', label: 'SIP server', text: 'Kamailio added me to its contributor credits for reviewing the SIP server’s source code for security issues.', url: 'https://github.com/kamailio/kamailio-credits/pull/31', link: 'Contributor credit'},
  xgboost,
];

// Reuse the clipping verbatim. Only the outer quotation marks belong to the view.
function clipping(outlet, subject) {
  const item = editions.find(e => e.outlet === outlet && (!subject || e.subject === subject));
  return {source: item.outlet, url: item.url, quote: item.quote.slice(1,-1)};
}

const quoted = [
  {...clipping('The Hacker News', 'Langflow'), label: 'THN · Langflow', context: 'Langflow · Mar 20, 2026'},
  {...clipping('The Hacker News', 'PHP-FPM'), label: 'THN · PHP-FPM', context: 'PHP-FPM · Dec 17, 2026'},
  {...clipping('Security Buzz'), context: 'Langflow · Apr 3, 2026'},
  {source: 'TechRound', context: 'AI security · Apr 16, 2026',
    quote: 'It’s a basic software security problem dressed up in AI branding.',
    url: 'https://techround.co.uk/cybersecurity/experts-comment-has-the-ai-race-made-the-world-less-safe/'},
  {source: 'Penn State News', context: 'RSA Conference · Jun 16, 2025',
    quote: 'Attending RSAC opened my eyes to what the industry is truly focusing on',
    url: scholarProfile},
];

const named = [
  {...clipping('Help Net Security'), context: 'Langflow · Mar 27, 2026'},
  {source: 'Security Boulevard', context: 'Langflow · Apr 9, 2026',
    quote: 'The researcher who discovered CVE-2026-33017, Aviral Srivastava, found it while examining how Langflow maintainers fixed the previous vulnerability.',
    url: 'https://securityboulevard.com/2026/04/langchain-langflow-litellm-when-ais-foundation-code-becomes-the-attack-surface/'},
  {source: 'Valtry', context: 'Apache HTTP Server · Dec 10, 2026',
    quote: 'The flaw was reported by security researcher Aviral Srivastava',
    url: 'https://valtry.co.uk/news/apache-mod-http2-goaway-assertion-dos-cve-2026-141404'},
  {source: 'PowerSEC', context: 'PHP-FPM · Nov 22, 2026',
    quote: 'The CVE credits Stephan Lipp, David Korczynski and Aviral Srivastava as reporters',
    url: 'https://powersec.io/blog/cve-2026-129289-wordpress-php-fpm-update'},
  {source: 'Rhyno', context: 'PHP-FPM · Co-reporter · Dec 18, 2026',
    quote: 'The second flaw, uncovered by researcher Aviral Srivastava, has existed for roughly ten years.',
    url: 'https://rhyno.io/blogs/cybersecurity-news/php-remote-code-execution-flaws-december-2026/'},
  {source: 'iThome', context: 'Langflow · Taiwan · Mar 24, 2026', lang: 'zh-Hant',
    quote: '通報此事的Amazon資安工程師Aviral Srivastava', url: sourceFor('Taiwan')},
  {source: 'VPNCentral', context: 'Langflow · Mar 21, 2026',
    quote: 'Security researcher Aviral Srivastava, who reported the flaw',
    url: 'https://vpncentral.com/critical-langflow-flaw-was-exploited-within-20-hours-exposing-ai-pipelines-to-unauthenticated-rce/'},
  {source: 'TheCyberThrone', context: 'Langflow · Mar 27, 2026',
    quote: 'Security researcher Aviral Srivastava, who discovered and reported the flaw',
    url: 'https://thecyberthrone.in/2026/03/27/cisa-adds-langflow-and-trivy-bugs-to-kev-catalog/'},
];

const credits = [
  {quote: 'Aviral Srivastava', source: 'VulnCheck', context: 'OAuth2 Proxy · One of six finders in the CVE record', url: 'https://www.vulncheck.com/advisories/oauth2-proxy-7.5.1-before-7.15.5-authentication-bypass-via-skip-auth-path-matching'},
  {quote: 'The vulnerability CVE-2026-33017 was discovered by security researcher Aviral Srivastava', source: 'Cloud Security Alliance', context: 'Langflow · Research note', url: 'https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/03/CSA_research_note_langflow_cve_2026_33017_20260329-csa-styled.pdf'},
  {quote: 'Originally reported by Aviral Srivastava.', source: 'Samba', context: 'CVE-2026-135115 · Original reporter', url: 'https://www.samba.org/samba/security/CVE-2026-135115.html'},
  {quote: 'Aviral Srivastava discovered that Samba incorrectly determined whether local RPC clients were connecting as root.', source: 'Canonical', context: 'Ubuntu · USN-9885-1', url: 'https://ubuntu.com/security/notices/USN-9885-1'},
  {quote: 'Red Hat would like to thank Aviral Srivastava for reporting this issue.', source: 'Red Hat', context: 'Samba · CVE record', url: 'https://www.cve.org/CVERecord?id=CVE-2026-135115'},
];
export const citations = [
  ...quoted.map(entry => ({...entry, group: 'Quoted', speaker: 'Aviral Srivastava'})),
  ...named.map(entry => ({...entry, group: 'Named coverage'})),
  ...credits.map(entry => ({...entry, group: 'Research credits'})),
];

export const creditFor = name => citations.find(c => c.source === name).url;
export const unit42 = 'https://unit42.paloaltonetworks.com/autonomous-ai-cyber-attack-campaign/';
export const checkPoint = 'https://research.checkpoint.com/2026/23rd-march-threat-intelligence-report/';
export const ine = 'https://ine.com/blog/they-patched-the-door-but-left-the-window-open-inside-langflows-cve-2026-33017';

export const flagship = {
  id: 'CVE-2026-33017',
  chapters: [
    {
      label: 'Discovery', title: 'Langflow', date: 'March 2026',
      text: 'While reviewing an earlier fix, I found that a visitor could redefine a published AI workflow. That gave them code execution on the Langflow server without an account.',
      source: 'How I found it', url: 'https://www.helpnetsecurity.com/2026/03/27/cve-2026-33017-cve-2026-33634-exploited/',
    },
    {
      label: 'Impact', title: '20 hours', date: '18 March 2026',
      text: 'The advisory went public at 20:05 UTC on March 17. By 16:04 the next day, Sysdig had seen the first attempt to exploit the flaw.',
      source: 'Sysdig incident report', url: 'https://www.sysdig.com/blog/cve-2026-33017-how-attackers-compromised-langflow-ai-pipelines-in-20-hours',
    },
    {
      label: 'Recognition', title: 'Pwnie', date: 'August 2026',
      text: 'My discovery earned a 2026 Pwnie Awards nomination for Best Server-Side / Cloud Bug. INE later built a hands-on training lab around the finding.',
      source: 'See the nominees', url: 'https://news.risky.biz/risky-bulletin-pwnie-awards-2026-winners/',
    },
  ],
};

export const longLived = [
  {
    id: 'CVE-2026-135115', name: 'Samba', age: 11, day: '17 Dec', date: '2026-12-17',
    color: '#ffba61', fire: '#ff4c21', direction: 1, score: '8.8 High',
    impact: 'I found a flaw that could give an ordinary local user control of an entire Active Directory domain.',
    credit: 'Samba names me as the original reporter. The flaw dated back to version 4.2.0 in March 2015.',
    source: 'Samba advisory', href: 'https://www.samba.org/samba/security/CVE-2026-135115.html',
  },
  {
    id: 'CVE-2026-129289', name: 'PHP-FPM', age: 10, day: '19 Nov', date: '2026-11-19',
    color: '#84e4ff', fire: '#7863ff', direction: -1, score: '9.2 Critical',
    impact: 'I co-reported a flaw in PHP-FPM that could let a remote visitor run code on an affected server.',
    credit: 'The Hacker News quoted my analysis and described the flaw as a decade old.',
    source: 'The Hacker News', href: 'https://thehackernews.com/2026/12/to-me-my-php-admins-get-ready-for.html',
  },
];

export const outcomes = [
  {name: 'Unit 42', detail: 'Palo Alto Networks observed an AI agent try to exploit my Langflow CVE. The attempt failed.', url: unit42},
  {name: 'Check Point', detail: 'Check Point added intrusion prevention coverage for the Langflow vulnerability.', url: checkPoint},
  {name: 'INE', detail: 'INE built a hands-on training lab around my Langflow discovery.', url: ine},
  {name: 'Tenable', detail: 'Nessus plugin 397523 checks for the Apache HTTP/2 issue I reported.', url: 'https://www.tenable.com/plugins/nessus/397523'},
];

export const skills = [
  {
    id: 1,
    title: 'Offensive Security',
    level: 95,
    description: 'API and authorization testing, exploit development, privilege escalation, request smuggling and injection. Tools include Burp Suite and Cobalt Strike.',
    color: '#667eea',
    category: 'cybersecurity',
    featured: true
  },
  {
    id: 2,
    title: 'AI x Cybersecurity',
    level: 92,
    description: 'LLM and agent red teaming, prompt injection, goal hijacking, tool permissions, MCP, retrieval pipelines and training-data leakage.',
    color: '#764ba2',
    category: 'ai',
    featured: true
  },
  {
    id: 3,
    title: 'Red Teaming & Adversary Emulation',
    level: 94,
    description: 'MITRE ATT&CK, adversary emulation, threat intelligence, indicator enrichment and AI incident response.',
    color: '#f093fb',
    category: 'cybersecurity',
    featured: true
  },
  {
    id: 4,
    title: 'Symbolic Execution & Fuzzing',
    level: 88,
    description: 'Protocol fuzzing, symbolic execution, sandbox isolation and runtime checks with ASan and libFuzzer.',
    color: '#22d3ee',
    category: 'cybersecurity',
    featured: true
  },
  {
    id: 5,
    title: 'Cryptography & Secure Coding',
    level: 90,
    description: 'Cryptographic protocols, secure implementations, CTF automation, and crypto analysis',
    color: '#51cf66',
    category: 'cybersecurity',
    featured: true
  },
  {
    id: 6,
    title: 'Cloud Security & DevSecOps',
    level: 85,
    description: 'AWS IAM, threat modeling, code review, SAST/DAST, tenant isolation, container security and vulnerability triage.',
    color: '#ff6b6b',
    category: 'cloud',
    featured: true
  },
  {
    id: 7,
    title: 'Malware Analysis',
    level: 90,
    description: 'Static and dynamic analysis with IDA Pro, Ghidra, radare2 and LLDB.',
    color: '#ffd43b',
    category: 'cybersecurity',
    featured: false
  },
  {
    id: 8,
    title: 'Python',
    level: 95,
    description: 'Security tools and ML pipelines in Python, with Bash, JavaScript and SQL.',
    color: '#3776ab',
    category: 'programming',
    featured: false
  },
  {
    id: 9,
    title: 'C/C++ & Low-Level',
    level: 85,
    description: 'C, C++ and x86 assembly for Linux internals, eBPF, memory corruption and GPU memory analysis.',
    color: '#00599c',
    category: 'programming',
    featured: false
  },
  {
    id: 10,
    title: 'Network and Identity Security',
    description: 'HTTP/1.1 and HTTP/2, TLS and mTLS, FastCGI, DCE/RPC, Samba, Active Directory, OAuth 2.0, OIDC and reverse proxies.',
    category: 'cybersecurity',
    featured: false
  }
];

export const getFeaturedSkills = () => skills.filter(s => s.featured);
export const getSkillsByCategory = (category) => skills.filter(s => s.category === category);
export const getSkillById = (id) => skills.find(s => s.id === id);

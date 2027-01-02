// pdfUrl keeps the existing API and points to the paper, DOI or workshop listing.
export const research = [
  {
    id: 11,
    title: 'Attention Is Where You Attack',
    venue: 'arXiv preprint',
    year: 2026,
    authors: ['Aviral Srivastava', 'Sourav Panda'],
    description: 'Across 200 HarmBench prompts, our white-box evaluation measured attack success rates of 36% on Mistral-7B, 30% on LLaMA-3-8B and 1% on Gemma-2-9B.',
    pdfUrl: 'https://arxiv.org/abs/2605.00236',
    featured: true,
    status: 'preprint'
  },
  {
    id: 1,
    title: 'The Rashomon Attack Surface (RAS): Navigating Predictive Multiplicity to Route Around AI Safety',
    venue: 'MURE Workshop · AAAI 2026',
    year: 2026,
    authors: ['Aviral Srivastava', 'Sourav Panda'],
    description: 'Models with similar accuracy can disagree on which requests are safe. We studied what that means for AI safety evaluations.',
    abstract: 'We studied how models with similar accuracy can disagree on safety decisions.',
    pdfUrl: 'https://openreview.net/pdf?id=IpielPgxDq',
    featured: true,
    status: 'published'
  },
  {
    id: 2,
    title: 'R₀ for Agentic Tool-Networks: Spectral Thresholds and Intervention Levers in LLM-Agent Systems',
    venue: 'FAST Workshop · AAAI 2026',
    year: 2026,
    authors: ['Aviral Srivastava', 'Sourav Panda', 'Kushagra Srivastva'],
    description: 'In this contributed talk we modeled failure propagation across networks of agents and tools using spectral thresholds and Monte Carlo simulation.',
    abstract: 'Applies spectral graph theory to analyze and control information propagation thresholds in agentic LLM systems.',
    pdfUrl: 'https://fast-workshop.github.io/aaai2026/#accepted_papers:~:text=Spectral%20Thresholds%20and%20Intervention%20Levers',
    featured: true,
    status: 'published'
  },
  {
    id: 3,
    title: 'The Fundamental Limits of LLM Unlearning: Complexity-Theoretic Barriers and Provably Optimal Protocols',
    venue: 'Building Trust Workshop · ICLR 2025',
    year: 2025,
    authors: ['Aviral Srivastava'],
    description: 'In this sole-authored paper I proved that exact unlearning in transformers is coNP-hard and studied the trade-offs for approximate unlearning.',
    abstract: 'Explores the fundamental computational barriers in LLM unlearning and proposes provably optimal protocols for secure model updates.',
    pdfUrl: 'https://iclr.cc/virtual/2025/33328',
    featured: true,
    status: 'published'
  },
  {
    id: 4,
    title: 'A Formal Framework for Assessing and Mitigating Emergent Security Risks in Generative AI Models: Bridging Theory and Dynamic Risk Mitigation',
    venue: 'Red Teaming GenAI Workshop · NeurIPS 2024',
    year: 2024,
    authors: ['Aviral Srivastava', 'Sourav Panda'],
    description: 'Formal framework bridging theory and dynamic risk mitigation for generative AI security.',
    abstract: 'Presents a formal framework for assessing emergent security risks in generative AI and proposes dynamic mitigation strategies.',
    pdfUrl: 'https://arxiv.org/abs/2410.13897',
    featured: true,
    status: 'published'
  },
  {
    id: 5,
    title: 'Beyond the Single Solution — The Rashomon Effect in Reinforcement Learning',
    venue: 'MURE Workshop · AAAI 2026',
    year: 2026,
    authors: ['Sourav Panda', 'Aviral Srivastava', 'Jonathan Dodge'],
    description: 'How multiple equally-good RL policies create challenges for safety and interpretability.',
    abstract: 'Examines how multiple equally-performing RL policies create challenges for safety, interpretability, and deployment.',
    pdfUrl: 'https://openreview.net/pdf?id=O6RkhuyVOI',
    featured: false,
    status: 'published'
  },
  {
    id: 6,
    title: 'Unlocking New Strategies: Intrinsic Exploration for Evolving Macro and Micro Actions',
    venue: 'IMOL Workshop · NeurIPS 2024',
    year: 2024,
    authors: ['Sourav Panda', 'Aviral Srivastava', 'Jonathan Dodge'],
    description: 'Novel intrinsic motivation mechanisms for hierarchical action discovery in RL.',
    abstract: 'Proposes intrinsic exploration mechanisms for discovering and evolving macro and micro action strategies.',
    pdfUrl: 'https://openreview.net/pdf?id=yfAB7nWiFV',
    featured: false,
    status: 'published'
  },
  {
    id: 7,
    title: 'Anticipated Network Surveillance — An Extrapolated Study to Predict Cyber-Attacks Using Machine Learning and Data Analytics',
    venue: 'arXiv preprint',
    year: 2023,
    authors: ['Aviral Srivastava', 'Dhyan Thakkar', 'Sharda Valiveti', 'Pooja Shah', 'Gaurang Raval'],
    description: 'Predictive cyber-attack detection using machine learning and network surveillance data.',
    abstract: 'An extrapolated study leveraging ML to anticipate and predict cyber-attacks through network surveillance data.',
    pdfUrl: 'https://arxiv.org/abs/2312.17270',
    featured: false,
    status: 'preprint'
  },
  {
    id: 8,
    title: 'Unveiling the Veil of Deception: An Insightful Journey into Adversarial Attacks and Defence Mechanisms in Deep Learning Networks',
    venue: 'IEEE · IC3I 2023',
    year: 2023,
    authors: ['Aviral Srivastava', 'Priyansh Sanghavi', 'Viral Parmar'],
    description: 'Comprehensive survey of adversarial attack techniques and defense strategies in deep learning.',
    abstract: 'Surveys adversarial attack techniques and defense strategies across deep learning architectures.',
    pdfUrl: 'https://doi.org/10.1109/ic3i59117.2023.10397947',
    featured: false,
    status: 'published'
  },
  {
    id: 9,
    title: 'Digital Power Play: Unraveling the Evolution of State-Sponsored Cyber Operations',
    venue: 'IEEE · SIN 2023',
    year: 2023,
    authors: ['Aviral Srivastava', 'Viral Parmar', 'Priyansh Sanghavi', 'Seema Rani'],
    description: 'Analysis of the evolution, tactics, and strategic implications of nation-state cyber operations.',
    abstract: 'Examines the progression of nation-state cyber operations and their strategic implications.',
    pdfUrl: 'https://doi.org/10.1109/sin60469.2023.10474610',
    featured: false,
    status: 'published'
  },
  {
    id: 10,
    title: 'Securing the Future of IoT: A Comprehensive Framework for Real-Time Attack Detection and Mitigation in IoT Networks',
    venue: 'IEEE · ICCCNT 2023',
    year: 2023,
    authors: ['Aviral Srivastava', 'Usha Jain'],
    description: 'Real-time attack detection and mitigation framework for IoT network security.',
    abstract: 'Proposes a comprehensive framework for detecting and mitigating attacks in IoT networks in real-time.',
    pdfUrl: 'https://doi.org/10.1109/icccnt56998.2023.10307306',
    featured: false,
    status: 'published'
  },
];

// Penn State reports more than 20 peer-reviewed publications. The selections above include preprints.
// https://www.psu.edu/news/information-sciences-and-technology/story/ist-cybersecurity-graduate-named-rsa-conference-security
export const TOTAL_PAPERS = '20+';

export const getFeaturedResearch = () => research.filter(r => r.featured);
export const getResearchByVenue = (venue) => research.filter(r => r.venue === venue);
export const getResearchById = (id) => research.find(r => r.id === id);

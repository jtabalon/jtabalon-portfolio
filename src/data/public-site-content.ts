export const publicSiteMetadata = {
  canonicalUrl: 'https://www.josephtabalonjr.com/',
  title: 'Joseph Tabalon | Senior Data Scientist',
  description:
    'Senior Data Scientist building machine-learning systems from rigorous modeling and evaluation through reliable, secure deployment.',
  socialPreviewUrl: 'https://www.josephtabalonjr.com/social-preview.png',
  socialPreviewAlt: 'Joseph Tabalon, Senior Data Scientist',
  portraitUrl: 'https://www.josephtabalonjr.com/joseph-tabalon.png',
  githubProfileUrl: 'https://github.com/jtabalon',
} as const;

export const publicSiteContent = {
  name: 'Joseph Tabalon',
  role: 'Senior Data Scientist',
  hero: {
    valueProposition:
      'I build machine learning systems that hold up beyond the notebook, from rigorous evaluation to secure deployment.',
    emailLabel: 'Email me',
    emailHref: 'mailto:joseph@tabalon.io',
  },
  navigation: [
    { label: 'Work', targetId: 'work' },
    { label: 'About', targetId: 'about' },
    { label: 'Contact', targetId: 'contact' },
  ],
  publishedWork: {
    id: 'work',
    title: 'Published Work',
    publication: {
      name: 'LungQuant',
      summary: 'Measuring air trapping in lung CT scans',
      inference: [
        { method: 'SyN', seconds: 418.46 },
        { method: 'LungReg', seconds: 2.27 },
      ],
      publicationTitle:
        'CNN-based Deformable Registration Facilitates Fast and Accurate Air Trapping Measurements at Inspiratory and Expiratory CT',
      publicationMeta: 'Radiology: Artificial Intelligence · 2022',
      contribution:
        'Our team evaluated how quickly and accurately LungReg aligned CT scans taken at inhalation and exhalation. I co-authored the paper, contributed to the statistical analysis and wrote code for LungQuant.',
      links: [
        {
          label: 'Read the peer-reviewed paper',
          href: 'https://doi.org/10.1148/ryai.2021210211',
        },
        {
          label: 'Inspect the public GitHub repository',
          href: 'https://github.com/jtabalon/LungQuant',
        },
        {
          label: 'View GitHub profile',
          href: 'https://github.com/jtabalon',
        },
      ],
    },
  },
  careerSnapshot: {
    id: 'career',
    title: 'Career Snapshot',
    entries: [
      {
        organization: 'VivSoft Technologies',
        role: 'Data Scientist → Senior Data Scientist',
        period: '2021 — Present',
        description:
          'Modeling, data systems and secure deployment for production machine learning.',
        link: null,
      },
      {
        organization: 'San Diego State University',
        role: 'Research Assistant',
        period: '2020 — 2022',
        description:
          'Lung CT image registration and statistical analysis for the LungQuant study.',
        link: {
          label: 'View the published work',
          href: '/#work',
        },
      },
      {
        organization: 'Earlier experience',
        role: 'Air Force Research Laboratory · California Air National Guard',
        period: '2020 — 2023',
        description:
          'Machine learning research and technical service.',
        link: null,
      },
    ],
    education: {
      label: 'Education',
      description:
        'M.S. Statistics, 2022 · B.S. Mathematics (Computer Science emphasis), 2020 · San Diego State University',
    },
  },
  about: {
    id: 'about',
    title: 'About',
    question: 'What happens after evaluation?',
    paragraphs: [
      'I like working through that question early with the people who will build, use and maintain the system.',
      'Which errors matter most? What can we measure? What would make us reconsider a deployment?',
    ],
  },
  contact: {
    id: 'contact',
    title: 'Contact',
    description:
      'Hiring for a senior role in production ML?',
    emailLabel: 'Email me',
    emailAddress: 'joseph@tabalon.io',
    emailHref: 'mailto:joseph@tabalon.io',
    linkedInLabel: 'LinkedIn',
    linkedInHref: 'https://www.linkedin.com/in/josephtabalonjr',
  },
} as const;

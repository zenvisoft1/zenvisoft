export const DEFAULT_SERVICES = [
  {
    slug: 'ux-ui',
    title: 'UX/UI Design',
    icon: 'Palette',
    description:
      'Research-led interfaces and design systems that turn complex workflows into simple, conversion-ready experiences.',
    imageUrl:
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=400&q=80',
    techs: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
    order: 1,
    isActive: true,
  },
  {
    slug: 'mobile-app',
    title: 'Mobile App Development',
    icon: 'Smartphone',
    description:
      'Native-quality React Native and Flutter apps with offline support, push notifications, and smooth store releases.',
    imageUrl:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=400&q=80',
    techs: ['React Native', 'Flutter', 'iOS', 'Android', 'Firebase'],
    order: 2,
    isActive: true,
  },
  {
    slug: 'web-dev',
    title: 'Web Development',
    icon: 'Globe',
    description:
      'Next.js applications with sub-second load times, SEO-ready architecture, and 95+ Lighthouse scores.',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
    techs: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    order: 3,
    isActive: true,
  },
  {
    slug: 'saas',
    title: 'SaaS Development',
    icon: 'Layers',
    description:
      'Multi-tenant platforms with billing, role-based access, and analytics built in from day one.',
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
    techs: ['Node.js', 'PostgreSQL', 'Stripe', 'Multi-tenancy', 'GraphQL'],
    order: 4,
    isActive: true,
  },
  {
    slug: 'ai-python',
    title: 'AI & Python Development',
    icon: 'Bot',
    description:
      'Building intelligent AI solutions, automation, and scalable Python backends, from smart chatbots to custom ML pipelines.',
    imageUrl: '/images/services/ai-python.png',
    techs: ['Python', 'FastAPI', 'OpenAI', 'LangChain', 'TensorFlow'],
    order: 5,
    isActive: true,
  },
  {
    slug: 'devops',
    title: 'DevOps/Cloud',
    icon: 'Server',
    description:
      'CI/CD pipelines and AWS infrastructure that deploy with zero downtime and scale automatically.',
    imageUrl:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
    techs: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform'],
    order: 6,
    isActive: true,
  },
];

export const DEFAULT_PROJECTS = [
  {
    slug: 'ai-powered-mobile-app',
    title: 'AI-Powered Mobile App',
    category: 'Mobile App',
    description:
      'Problem: High drop-offs during onboarding. Solution: Built predictive autofill and native biometric flows. Result: Cut customer onboarding time by 60% for a fintech startup.',
    imageUrl:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    tags: ['Fintech', 'Mobile App', 'AI Engine'],
    featured: true,
    order: 1,
  },
  {
    slug: 'analytics-dashboard',
    title: 'Analytics Dashboard',
    category: 'SaaS',
    description:
      'Problem: Siloed operational data caused reporting bottlenecks. Solution: Built unified sub-second pipeline and dashboard. Result: Gave operations teams real-time visibility, reducing reporting time by 70%.',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    tags: ['Dashboard Design', 'Web Application', 'Real-Time Data'],
    featured: true,
    order: 2,
  },
  {
    slug: 'voice-controlled-smart-home-interface',
    title: 'Voice-Controlled Smart Home Interface',
    category: 'AI / ML',
    description:
      'Problem: High latency in multi-device network communication. Solution: Architected a local-first voice control hub. Result: Delivered a unified control panel used by 10k+ connected devices.',
    imageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    tags: ['IoT Systems', 'Voice UI/UX', 'Cloud Infrastructure'],
    featured: true,
    order: 3,
  },
];

export const DEFAULT_TEAM_MEMBERS = [
  {
    name: 'Arif Rahman',
    role: 'Head of Engineering',
    credential: '10+ yrs distributed cloud & SaaS architecture',
    imageUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/company/zenvi-soft/',
    facebookUrl: 'https://web.facebook.com/zenvisoft',
    email: 'inbox@zenvisoft.io',
    order: 1,
    isActive: true,
  },
  {
    name: 'Nadia Islam',
    role: 'Lead Product Designer',
    credential: '8+ yrs design systems & complex workflow UX',
    imageUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/company/zenvi-soft/',
    facebookUrl: 'https://web.facebook.com/zenvisoft',
    email: 'inbox@zenvisoft.io',
    order: 2,
    isActive: true,
  },
  {
    name: 'Tariq Hasan',
    role: 'Senior Full-Stack Architect',
    credential: '7+ yrs Next.js, TypeScript & high-load backend',
    imageUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/company/zenvi-soft/',
    facebookUrl: 'https://web.facebook.com/zenvisoft',
    email: 'inbox@zenvisoft.io',
    order: 3,
    isActive: true,
  },
  {
    name: 'Sara Chowdhury',
    role: 'Principal DevOps Engineer',
    credential: '6+ yrs automated CI/CD & Kubernetes reliability',
    imageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/company/zenvi-soft/',
    facebookUrl: 'https://web.facebook.com/zenvisoft',
    email: 'inbox@zenvisoft.io',
    order: 4,
    isActive: true,
  },
];

export const DEFAULT_CAREERS = [
  {
    slug: 'senior-full-stack-engineer',
    title: 'Senior Full-Stack Engineer',
    department: 'Engineering',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    description:
      'Own end-to-end architecture and feature delivery across Next.js, TypeScript, Node.js, and cloud infrastructure.',
    tags: ['Next.js', 'Node.js', 'TypeScript', 'PostgreSQL'],
    isActive: true,
  },
  {
    slug: 'lead-ui-ux-product-designer',
    title: 'Lead UI/UX Product Designer',
    department: 'Design',
    location: 'Remote (US / Europe)',
    type: 'Full-time',
    description:
      'Design intuitive workflows, scalable design systems, and interactive prototypes for SaaS and AI products.',
    tags: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
    isActive: true,
  },
  {
    slug: 'senior-cloud-devops-architect',
    title: 'Senior Cloud & DevOps Architect',
    department: 'Infrastructure',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    description:
      'Build zero-downtime CI/CD pipelines, Kubernetes clusters, and resilient AWS cloud infrastructure.',
    tags: ['AWS', 'Kubernetes', 'Docker', 'CI/CD'],
    isActive: true,
  },
  {
    slug: 'mobile-app-lead-react-native',
    title: 'Mobile App Lead (React Native)',
    department: 'Engineering',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    description:
      'Lead mobile app engineering across iOS and Android with smooth animations, offline sync, and automated releases.',
    tags: ['React Native', 'iOS', 'Android', 'TypeScript'],
    isActive: true,
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    quote:
      'They shipped our MVP in 6 weeks and our checkout conversion rose 28%.',
    author: 'Lena Carter',
    role: 'Creative Director, FinScale',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    order: 1,
    isActive: true,
  },
  {
    quote:
      "Clear communication, weekly demos, zero surprises. Best engineering partner we've had.",
    author: 'Jordan Blake',
    role: 'Product Manager, CloudOps',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    order: 2,
    isActive: true,
  },
  {
    quote:
      'Our platform handled 5x traffic on launch day without a single outage.',
    author: 'Sofia Kim',
    role: 'VP of Engineering, MetricFlow',
    avatarUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    order: 3,
    isActive: true,
  },
  {
    quote:
      'They challenged our assumptions and simplified the product. Our churn dropped noticeably.',
    author: 'Ethan Brooks',
    role: 'Founder & CEO, DataPulse',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    order: 4,
    isActive: true,
  },
];


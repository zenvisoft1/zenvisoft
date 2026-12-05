import type { PublicServiceDTO } from '@/lib/data/services';

const FALLBACK_TIMESTAMP = '2026-01-01T00:00:00.000Z';

function makeService(
  config: Omit<
    PublicServiceDTO,
    'createdAt' | 'updatedAt' | 'order' | 'isPublished' | 'isFeatured'
  > & { order: number }
): PublicServiceDTO {
  return {
    ...config,
    isPublished: true,
    isFeatured: config.order <= 3,
    createdAt: FALLBACK_TIMESTAMP,
    updatedAt: FALLBACK_TIMESTAMP,
  };
}

export const FALLBACK_PUBLIC_SERVICES: PublicServiceDTO[] = [
  makeService({
    id: 'fallback-custom-web-applications',
    order: 1,
    slug: 'custom-web-applications',
    title: 'Custom Web Applications',
    shortDescription:
      'High-performance Next.js & cloud-native web platforms engineered for speed, security, and long-term scale.',
    icon: 'Globe',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'Custom Web Applications built for real scale',
      subtitle:
        'From customer portals and internal operations suites to high-traffic SaaS frontends, our senior engineers architect clean Next.js and Node.js web platforms end to end.',
      image: {
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'Next.js & React Architecture',
        description:
          'Server-rendered, edge-ready interfaces with TypeScript strictness and modular design systems.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'API & Database Engineering',
        description:
          'Resilient REST and GraphQL backends backed by PostgreSQL, MongoDB, and Redis caching.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Internal Admin & Ops Dashboards',
        description:
          'Role-based control panels, approval workflows, audit logs, and real-time reporting.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Cloud Deployment & CI/CD',
        description:
          'Automated testing, preview environments, security hardening, and zero-downtime releases.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'How we ship your web platform',
      description:
        'A transparent sprint cadence built around working software and shared Git repositories.',
      steps: [
        {
          title: 'Architecture & Scope',
          description:
            'We map user flows, data models, integrations, and milestones before writing production code.',
        },
        {
          title: 'UI System & Core APIs',
          description:
            'Design system components and authenticated backend endpoints come together in parallel.',
        },
        {
          title: 'Weekly Staging Releases',
          description:
            'Review live builds every week with automated checks, security reviews, and performance tuning.',
        },
        {
          title: 'Launch & Handoff',
          description:
            'Production deployment, observability setup, full documentation, and clean IP handoff.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why build your web app with Zenvisoft?',
      items: [
        {
          title: 'Senior Full-Stack Ownership',
          description:
            'Your project is led directly by experienced TypeScript, React, and backend architects.',
        },
        {
          title: 'SEO & Core Web Vitals First',
          description:
            'Semantic HTML, clean metadata, accessible controls, and fast initial page loads out of the box.',
        },
        {
          title: 'Maintainable Codebase',
          description:
            'Zero spaghetti hacks—clean modular structure any future internal team can extend effortlessly.',
        },
      ],
    },
    tools: {
      heading: 'Web Technologies & Stack',
      items: [
        { name: 'Next.js', logo: { url: '', publicId: '' } },
        { name: 'React', logo: { url: '', publicId: '' } },
        { name: 'TypeScript', logo: { url: '', publicId: '' } },
        { name: 'Node.js', logo: { url: '', publicId: '' } },
        { name: 'PostgreSQL', logo: { url: '', publicId: '' } },
        { name: 'MongoDB', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Planning a custom web platform?',
      subtitle:
        'Share your requirements with our engineering lead and receive a scoped technical roadmap and estimate within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'Custom Web Applications',
      description:
        'High-performance Next.js, React, and Node.js custom web applications built by senior engineers at Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-mobile-app-development',
    order: 2,
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    shortDescription:
      'Cross-platform iOS & Android apps with native speed, offline sync, and smooth store releases.',
    icon: 'Smartphone',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'iOS & Android Mobile Apps users love',
      subtitle:
        'We craft responsive React Native and Flutter applications connected to secure cloud APIs, push notifications, and real-time sync.',
      image: {
        url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'Cross-Platform iOS & Android',
        description:
          'Single clean codebase using React Native or Flutter with platform-native ergonomics.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Offline-First Sync',
        description:
          'Reliable local persistence and conflict-safe background synchronization when connectivity drops.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Payments, Biometrics & Push',
        description:
          'Face ID/Touch ID authentication, Stripe/in-app billing, deep links, and rich push notifications.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'App Store & Play Store Release',
        description:
          'Complete build signing, store compliance checks, TestFlight beta testing, and crash monitoring.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'Mobile delivery workflow',
      description:
        'Interactive device builds on TestFlight and internal tracks from the earliest sprints.',
      steps: [
        {
          title: 'Mobile UX & Flows',
          description:
            'Ergonomic mobile wireframes covering onboarding, edge states, and offline behavior.',
        },
        {
          title: 'Core App & API Sync',
          description:
            'Component library, secure auth tokens, and mobile-optimized API endpoints.',
        },
        {
          title: 'Device & Beta Testing',
          description:
            'Real-device QA across iOS and Android screen sizes via TestFlight and Firebase App Distribution.',
        },
        {
          title: 'Store Launch & Monitoring',
          description:
            'Store review submission, analytics wiring, and OTA update pipelines.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why build mobile apps with Zenvisoft?',
      items: [
        {
          title: 'Native Smoothness at Shared Cost',
          description:
            '60fps gestures and native navigation without maintaining two separate engineering teams.',
        },
        {
          title: 'Backend + Mobile Together',
          description:
            'One unified team owns both the mobile app and the cloud APIs so nothing falls through the cracks.',
        },
        {
          title: 'Store Approval Readiness',
          description:
            'Privacy manifests, permission prompts, and review guidelines handled proactively.',
        },
      ],
    },
    tools: {
      heading: 'Mobile Technologies',
      items: [
        { name: 'React Native', logo: { url: '', publicId: '' } },
        { name: 'Expo', logo: { url: '', publicId: '' } },
        { name: 'Flutter', logo: { url: '', publicId: '' } },
        { name: 'TypeScript', logo: { url: '', publicId: '' } },
        { name: 'Firebase', logo: { url: '', publicId: '' } },
        { name: 'Node.js', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Ready to launch on iOS and Android?',
      subtitle:
        'Tell us about your mobile product and get a clear architecture plan and timeline within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'Mobile App Development (iOS & Android)',
      description:
        'Cross-platform React Native and Flutter mobile app development for iOS and Android by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-saas-product-development',
    order: 3,
    slug: 'saas-product-development',
    title: 'SaaS Product Development',
    shortDescription:
      'Multi-tenant architectures, subscription billing, team permissions, and analytics built from day one.',
    icon: 'Layers',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'SaaS Products architected for recurring growth',
      subtitle:
        'Turn your product vision into a multi-tenant SaaS platform with workspaces, Stripe subscriptions, granular RBAC, and enterprise-ready security.',
      image: {
        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'Multi-Tenant Architecture',
        description:
          'Strict tenant data isolation, organization workspaces, and invite/role management.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Billing & Usage Metering',
        description:
          'Stripe subscriptions, seat-based tiers, webhooks, invoices, and plan gating.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Analytics & Reporting',
        description:
          'Customer-facing dashboards, CSV/PDF exports, and audit trails.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Enterprise Auth & Security',
        description:
          'SSO readiness, API keys, rate limiting, and clean tenant-scoped access controls.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'SaaS build roadmap',
      description:
        'Ship a focused V1 fast while keeping the data model ready for enterprise scale.',
      steps: [
        {
          title: 'MVP Scope & Domain Model',
          description:
            'Prioritize high-value core workflows and design clean tenant-aware database schemas.',
        },
        {
          title: 'Auth, Billing & App Core',
          description:
            'Workspaces, Stripe billing hooks, and core product features built side by side.',
        },
        {
          title: 'QA & Load Readiness',
          description:
            'End-to-end tests, webhook idempotency verification, and query indexing.',
        },
        {
          title: 'Launch & Iteration',
          description:
            'Production rollout with telemetry and continuous feature sprints.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why build your SaaS with Zenvisoft?',
      items: [
        {
          title: 'Zero Rewrites Later',
          description:
            'Multi-tenancy, billing edge cases, and RBAC are designed cleanly from sprint one.',
        },
        {
          title: 'Product-Minded Engineers',
          description:
            'We help trim unnecessary bloat so your MVP reaches paying customers faster.',
        },
        {
          title: 'Full Code & Cloud Ownership',
          description:
            'Deployed to your cloud and GitHub repositories with zero vendor lock-in.',
        },
      ],
    },
    tools: {
      heading: 'SaaS Stack',
      items: [
        { name: 'Next.js', logo: { url: '', publicId: '' } },
        { name: 'TypeScript', logo: { url: '', publicId: '' } },
        { name: 'PostgreSQL', logo: { url: '', publicId: '' } },
        { name: 'Stripe', logo: { url: '', publicId: '' } },
        { name: 'Redis', logo: { url: '', publicId: '' } },
        { name: 'AWS', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Building a new SaaS product?',
      subtitle:
        'Discuss your roadmap with our team and get a scoped milestone plan within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'SaaS Product Development',
      description:
        'End-to-end SaaS product architecture, multi-tenant backends, and Stripe billing by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-ai-process-automation',
    order: 4,
    slug: 'ai-process-automation',
    title: 'AI & Process Automation',
    shortDescription:
      'Custom AI agents, LLM integrations, RAG knowledge bases & reliable workflow automation.',
    icon: 'Cpu',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'Practical AI & Process Automation for your business',
      subtitle:
        'Connect LLMs, document pipelines, and internal tools with guardrails, structured outputs, and human-in-the-loop review.',
      image: {
        url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'RAG & Knowledge Assistants',
        description:
          'Private semantic search and cited Q&A over company documents, tickets, and SOPs.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Workflow & Ops Automation',
        description:
          'Automate repetitive triage, data extraction, CRM updates, and invoice classification.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Structured AI Agents',
        description:
          'Tool-calling agents with strict schema validation, audit trails, and fallback logic.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Evaluation & Cost Guardrails',
        description:
          'Prompt regression suites, latency caching, rate limits, and token spend monitoring.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'How we ship reliable AI systems',
      description:
        'Grounded in measurable accuracy and safe production guardrails—never fragile demos.',
      steps: [
        {
          title: 'Workflow Audit & ROI Map',
          description:
            'Identify high-leverage manual bottlenecks and verify data readiness.',
        },
        {
          title: 'Pipeline & Eval Prototype',
          description:
            'Test prompts, retrieval quality, and structured schemas against real sample inputs.',
        },
        {
          title: 'App & Tool Integration',
          description:
            'Embed the workflow into your web product, Slack, CRM, or internal console.',
        },
        {
          title: 'Monitoring & Guardrails',
          description:
            'Track accuracy, edge-case fallbacks, and usage budgets in production.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why build AI workflows with Zenvisoft?',
      items: [
        {
          title: 'Production Engineering First',
          description:
            'Retries, deterministic validation, and clear human escalation paths built in.',
        },
        {
          title: 'Private Data Boundaries',
          description:
            'Permission-aware retrieval ensuring users only query documents they are authorized to view.',
        },
        {
          title: 'Vendor Flexibility',
          description:
            'Clean abstractions across Gemini, OpenAI, Anthropic, and open-weight models.',
        },
      ],
    },
    tools: {
      heading: 'AI & Automation Stack',
      items: [
        { name: 'Gemini API', logo: { url: '', publicId: '' } },
        { name: 'OpenAI', logo: { url: '', publicId: '' } },
        { name: 'TypeScript', logo: { url: '', publicId: '' } },
        { name: 'Python', logo: { url: '', publicId: '' } },
        { name: 'pgvector', logo: { url: '', publicId: '' } },
        { name: 'Next.js', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Want to automate manual workflows with AI?',
      subtitle:
        'Share your operational bottleneck and we will propose a practical architecture and estimate.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'AI & Process Automation',
      description:
        'Custom AI agents, RAG assistants, and automated business workflows built by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-ui-ux-design',
    order: 5,
    slug: 'ui-ux-design',
    title: 'UI/UX Design',
    shortDescription:
      'Conversion-focused interfaces, user research, and scalable design systems engineered for web and mobile.',
    icon: 'Palette',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'UI/UX Design & Scalable Design Systems',
      subtitle:
        'Clean, high-trust digital interfaces designed directly alongside frontend engineers so every state implements smoothly.',
      image: {
        url: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'Product Discovery & Wireframes',
        description:
          'Clarify information architecture and user journeys before visual polish begins.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'High-Fidelity Product UI',
        description:
          'Modern, accessible SaaS dashboards, marketing sites, and mobile screens in Figma.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Component Design Systems',
        description:
          'Reusable tokens, typography scales, interactive states, and dark/light variants.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Interactive Clickable Prototypes',
        description:
          'Test core flows with stakeholders and early customers before engineering commits.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'Our design process',
      description:
        'Iterative Figma reviews every few days with developer-ready handoff specs.',
      steps: [
        {
          title: 'UX Audit & Flow Mapping',
          description:
            'Understand users, remove friction points, and align key conversion paths.',
        },
        {
          title: 'Wireframes & Hierarchy',
          description:
            'Establish layout structure, responsive breakpoints, and content clarity.',
        },
        {
          title: 'Visual Direction & UI',
          description:
            'Craft clean brand styling, micro-interactions, empty states, and error states.',
        },
        {
          title: 'Design System Handoff',
          description:
            'Organized Figma variables, tokens, and specs ready for Tailwind and React.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why design with Zenvisoft?',
      items: [
        {
          title: 'Designed for Real Code',
          description:
            'Our designers collaborate daily with Next.js and React engineers—no unbuildable concepts.',
        },
        {
          title: 'Accessibility by Default',
          description:
            'High color contrast, clear focus states, and readable hierarchy across every screen.',
        },
        {
          title: 'Conversion & Clarity',
          description:
            'Every layout prioritizes user comprehension and clear action over decorative clutter.',
        },
      ],
    },
    tools: {
      heading: 'Design Tooling',
      items: [
        { name: 'Figma', logo: { url: '', publicId: '' } },
        { name: 'Design Systems', logo: { url: '', publicId: '' } },
        { name: 'Tailwind CSS', logo: { url: '', publicId: '' } },
        { name: 'Framer / Motion', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Need sharper UX or a full product redesign?',
      subtitle:
        'Tell us what you are building and receive a scoped design & prototype proposal within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'UI/UX Design',
      description:
        'Research-led product UI/UX design, clickable Figma prototypes, and scalable design systems by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-ecommerce-development',
    order: 6,
    slug: 'ecommerce-development',
    title: 'E-commerce Development',
    shortDescription:
      'Fast, headless storefronts and custom checkout experiences engineered for global sales.',
    icon: 'ShoppingBag',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'High-Speed E-commerce & Headless Storefronts',
      subtitle:
        'Custom digital storefronts, multi-currency checkouts, inventory sync, and merchant consoles built to convert smoothly across mobile and desktop.',
      image: {
        url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'Custom Headless Storefronts',
        description:
          'Sub-second Next.js catalog pages, instant search/filtering, and mobile-first product views.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Payments & Checkout Flows',
        description:
          'Stripe, SSLCommerz, local gateways, promo codes, tax calculation, and order emails.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Inventory & ERP Sync',
        description:
          'Real-time stock reservations, webhook sync, and multi-warehouse fulfillment tracking.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Merchant Admin Console',
        description:
          'Manage products, variants, coupons, refunds, and customer orders cleanly.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'E-commerce delivery milestones',
      description:
        'Built around speed, checkout reliability, and clean catalog management.',
      steps: [
        {
          title: 'Catalog & Payment Scoping',
          description:
            'Define variants, shipping zones, tax rules, and regional payment integrations.',
        },
        {
          title: 'Storefront & Cart Experience',
          description:
            'Fast product discovery, persistent cart state, and frictionless mobile checkout.',
        },
        {
          title: 'Order & Admin Workflows',
          description:
            'Webhook verification, transactional order emails, and merchant operations tools.',
        },
        {
          title: 'QA & Launch',
          description:
            'Sandbox payment testing, SEO structured product metadata, and production cutover.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why launch your store with Zenvisoft?',
      items: [
        {
          title: 'Mobile-First Checkout Speed',
          description:
            'Lightweight storefronts designed to keep shoppers moving smoothly from product to payment.',
        },
        {
          title: 'Global & Local Gateways',
          description:
            'Seamless integration with Stripe, international cards, and regional payment providers.',
        },
        {
          title: 'Built-In Technical SEO',
          description:
            'Clean URLs, canonicals, sitemaps, and rich product metadata ready for search discovery.',
        },
      ],
    },
    tools: {
      heading: 'E-commerce Stack',
      items: [
        { name: 'Next.js', logo: { url: '', publicId: '' } },
        { name: 'Stripe', logo: { url: '', publicId: '' } },
        { name: 'Shopify Headless', logo: { url: '', publicId: '' } },
        { name: 'TypeScript', logo: { url: '', publicId: '' } },
        { name: 'PostgreSQL', logo: { url: '', publicId: '' } },
        { name: 'Cloudinary', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Ready to upgrade your online store?',
      subtitle:
        'Share your catalog size and payment needs to receive a tailored technical estimate within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'E-commerce Development',
      description:
        'Fast, conversion-focused headless e-commerce storefronts and custom checkout platforms by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-ai-python',
    order: 7,
    slug: 'ai-python',
    title: 'AI & Python Development',
    shortDescription:
      'Building intelligent AI solutions, automation, and scalable Python backends, from smart chatbots to custom ML pipelines.',
    icon: 'Bot',
    cardImage: {
      url: '/images/services/ai-python.png',
      publicId: '',
    },
    hero: {
      title: 'AI & Python Development engineered for scale',
      subtitle:
        'Building intelligent AI solutions, automation, and scalable Python backends, from smart chatbots to custom ML pipelines.',
      image: {
        url: '/images/services/ai-python.png',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'FastAPI & Python Backends',
        description:
          'High-throughput asynchronous APIs, background task workers, and clean Pydantic contracts.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'AI Chatbots & RAG Systems',
        description:
          'Context-aware assistants grounded in your private documents with strict access control.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Custom ML & Data Pipelines',
        description:
          'Training, inference endpoints, batch scoring, and reproducible Python ML workflows.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Workflow & Agent Automation',
        description:
          'Automated document extraction, classification, and tool-calling agents integrated into your ops.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'How we deliver AI & Python systems',
      description:
        'Structured around measurable accuracy, fast APIs, and safe production guardrails.',
      steps: [
        {
          title: 'Data & Use-Case Audit',
          description:
            'Evaluate data sources, latency targets, and automation ROI before implementation.',
        },
        {
          title: 'Python API & Model Prototype',
          description:
            'Build FastAPI endpoints, retrieval indexes, and automated evaluation suites.',
        },
        {
          title: 'App Integration & Guardrails',
          description:
            'Connect seamlessly with Next.js frontends, webhooks, retries, and spend limits.',
        },
        {
          title: 'Deployment & Monitoring',
          description:
            'Containerized cloud rollout with observability and model drift tracking.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why build AI & Python with Zenvisoft?',
      items: [
        {
          title: 'Clean Async Python Architecture',
          description:
            'Typed Python services built with FastAPI, Pydantic, and strict automated testing.',
        },
        {
          title: 'Production-Ready AI Guardrails',
          description:
            'Schema validation, deterministic fallbacks, and private data boundaries built in.',
        },
        {
          title: 'End-to-End Integration',
          description:
            'We integrate models cleanly into your existing web, mobile, and database stack.',
        },
      ],
    },
    tools: {
      heading: 'AI & Python Stack',
      items: [
        { name: 'Python', logo: { url: '', publicId: '' } },
        { name: 'FastAPI', logo: { url: '', publicId: '' } },
        { name: 'OpenAI', logo: { url: '', publicId: '' } },
        { name: 'LangChain', logo: { url: '', publicId: '' } },
        { name: 'TensorFlow', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Planning an AI or Python backend project?',
      subtitle:
        'Tell us what you want to automate or build and receive a scoped technical estimate within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'AI & Python Development',
      description:
        'Intelligent AI solutions, automation, FastAPI Python backends, smart chatbots, and ML pipelines by Zenvisoft.',
    },
  }),

  makeService({
    id: 'fallback-devops',
    order: 8,
    slug: 'devops',
    title: 'DevOps/Cloud',
    shortDescription:
      'CI/CD pipelines and AWS infrastructure that deploy with zero downtime and scale automatically.',
    icon: 'Server',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
      publicId: '',
    },
    hero: {
      title: 'DevOps & Cloud Infrastructure built for reliability',
      subtitle:
        'CI/CD pipelines, containerized workloads, Infrastructure as Code, and cloud observability engineered for zero-downtime releases.',
      image: {
        url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
        publicId: '',
      },
      ctaLabel: 'Get a Free Estimate',
      clientsSatisfiedText: '',
    },
    offerings: [
      {
        title: 'AWS & Cloud Architecture',
        description:
          'Secure VPC networking, IAM least-privilege policies, and autoscaling compute.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'CI/CD Release Pipelines',
        description:
          'Automated build, test, and zero-downtime deployment workflows with instant rollback.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Docker & Kubernetes',
        description:
          'Reproducible container builds, health checks, and clean orchestration.',
        image: { url: '', publicId: '' },
      },
      {
        title: 'Terraform & Observability',
        description:
          'Version-controlled infrastructure alongside logs, metrics, and actionable alerts.',
        image: { url: '', publicId: '' },
      },
    ],
    process: {
      heading: 'Cloud delivery workflow',
      description:
        'Reproducible, audited infrastructure from staging through production.',
      steps: [
        {
          title: 'Infrastructure Audit',
          description:
            'Review current bottlenecks, security posture, and cloud cost drivers.',
        },
        {
          title: 'IaC & Pipeline Setup',
          description:
            'Codify infrastructure with Terraform and wire automated CI/CD checks.',
        },
        {
          title: 'Hardening & Monitoring',
          description:
            'Configure backups, secrets management, TLS, and uptime alerting.',
        },
        {
          title: 'Handoff & Runbooks',
          description:
            'Clear documentation and incident playbooks owned completely by your team.',
        },
      ],
    },
    whyChoose: {
      heading: 'Why trust Zenvisoft with DevOps?',
      items: [
        {
          title: 'Infrastructure as Code',
          description:
            'Zero click-ops—every environment is reproducible from Git.',
        },
        {
          title: 'Security & Cost Discipline',
          description:
            'Right-sized cloud resources and least-privilege access from day one.',
        },
      ],
    },
    tools: {
      heading: 'Cloud & DevOps Stack',
      items: [
        { name: 'AWS', logo: { url: '', publicId: '' } },
        { name: 'Docker', logo: { url: '', publicId: '' } },
        { name: 'Kubernetes', logo: { url: '', publicId: '' } },
        { name: 'CI/CD', logo: { url: '', publicId: '' } },
        { name: 'Terraform', logo: { url: '', publicId: '' } },
      ],
    },
    cta: {
      title: 'Ready to streamline your cloud deployments?',
      subtitle:
        'Share your stack with our cloud architects for a practical optimization plan within 24 hours.',
      buttonLabel: 'Get a Free Estimate',
    },
    seo: {
      title: 'DevOps & Cloud Engineering',
      description:
        'Automated CI/CD, AWS cloud infrastructure, Docker, Kubernetes, and Terraform by Zenvisoft.',
    },
  }),
];

const SLUG_ALIAS_MAP: Record<string, string> = {
  'web-dev': 'custom-web-applications',
  'mobile-app': 'mobile-app-development',
  saas: 'saas-product-development',
  'ux-ui': 'ui-ux-design',
};

export function findFallbackServiceBySlug(
  rawSlug: string
): PublicServiceDTO | null {
  const normalized = rawSlug?.trim().toLowerCase();
  if (!normalized) return null;

  const targetSlug = SLUG_ALIAS_MAP[normalized] ?? normalized;
  return (
    FALLBACK_PUBLIC_SERVICES.find((service) => service.slug === targetSlug) ??
    null
  );
}

export function getFallbackRelatedServices(
  currentSlug: string,
  limit = 3
): PublicServiceDTO[] {
  const normalized = currentSlug?.trim().toLowerCase();
  const targetSlug = SLUG_ALIAS_MAP[normalized] ?? normalized;
  return FALLBACK_PUBLIC_SERVICES.filter(
    (service) => service.slug !== targetSlug
  ).slice(0, Math.max(1, limit));
}

/**
 * Matches a service slug from `?service=<slug>` against a list of dropdown labels
 * (e.g. "custom-web-applications" -> "Custom Web Application Development" or "Custom Web Applications").
 */
export function matchServiceOptionBySlug(
  slug: string | undefined,
  options: readonly string[]
): string {
  const normalized = slug?.trim().toLowerCase();
  if (!normalized || options.length === 0) return '';

  const fallback = findFallbackServiceBySlug(normalized);
  if (!fallback) return '';

  const exactMatch = options.find(
    (opt) => opt.toLowerCase() === fallback.title.toLowerCase()
  );
  if (exactMatch) return exactMatch;

  const SLUG_TO_OPTION_KEYWORDS: Record<string, string[]> = {
    'custom-web-applications': ['custom web', 'web application'],
    'mobile-app-development': ['mobile app'],
    'saas-product-development': ['saas'],
    'ai-process-automation': ['ai', 'automation'],
    'ai-python': ['ai', 'python', 'automation'],
    'ui-ux-design': ['ui/ux', 'ux/ui', 'design'],
    'ecommerce-development': ['e-commerce', 'ecommerce'],
    devops: ['devops', 'cloud', 'web'],
  };

  const keywords = SLUG_TO_OPTION_KEYWORDS[fallback.slug] ?? [
    fallback.title.toLowerCase(),
  ];

  const partialMatch = options.find((opt) => {
    const lower = opt.toLowerCase();
    return keywords.some((kw) => lower.includes(kw));
  });

  return partialMatch ?? '';
}


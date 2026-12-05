export type BlogCategory =
  | 'Architecture'
  | 'SaaS Engineering'
  | 'AI Systems'
  | 'Product Design';

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  codeSnippet?: {
    filename: string;
    code: string;
  };
}

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  authorName: string;
  authorRole: string;
  coverImageUrl: string;
  relatedServiceSlug: string;
  relatedServiceLabel: string;
  sections: BlogArticleSection[];
}

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  'Architecture',
  'SaaS Engineering',
  'AI Systems',
  'Product Design',
];

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  {
    slug: 'multi-tenant-saas-architecture-nextjs-postgres',
    title: 'Designing Multi-Tenant SaaS Architecture Without Future Rewrites',
    excerpt:
      'How to structure tenant isolation, workspace RBAC, and Stripe webhook idempotency cleanly from your very first sprint.',
    category: 'SaaS Engineering',
    publishedAt: '2026-11-18',
    readTime: '6 min read',
    authorName: 'Zenvisoft Engineering',
    authorRole: 'Systems Architecture Team',
    coverImageUrl:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    relatedServiceSlug: 'saas-product-development',
    relatedServiceLabel: 'SaaS Product Development',
    sections: [
      {
        heading: 'Start with strict tenant boundaries at the query layer',
        paragraphs: [
          'Early-stage SaaS products often start with single-user tables and bolt organizations on later. Retrofitting workspaces across dozens of routes and background jobs quickly becomes the single largest source of security bugs and delayed releases.',
          'Even in an MVP, passing an explicit organization context into every data access function keeps queries deterministic and prevents cross-tenant leakage.',
        ],
        bullets: [
          'Scope every domain record with an indexed organizationId foreign key.',
          'Resolve active role permissions on the server inside every mutation handler.',
          'Separate personal user profile fields from workspace membership state.',
        ],
      },
      {
        heading: 'Make billing webhooks idempotent by default',
        paragraphs: [
          'Payment providers retry webhook deliveries whenever network hiccups occur. Processing the same subscription event twice can accidentally grant duplicate credits or overwrite newer status transitions.',
        ],
        codeSnippet: {
          filename: 'billing/webhook-guard.ts',
          code: `export async function recordWebhookOnce(eventId: string) {
  const inserted = await WebhookEvent.updateOne(
    { eventId },
    { $setOnInsert: { processedAt: new Date() } },
    { upsert: true }
  );
  return inserted.upsertedCount === 1;
}`,
        },
      },
      {
        heading: 'Keep your MVP narrow, not your foundation sloppy',
        paragraphs: [
          'Shipping fast does not require cutting corners on data modeling or deployment automation. With clean workspace boundaries and idempotent billing hooks, your team can focus all subsequent sprints directly on customer-facing features.',
        ],
      },
    ],
  },
  {
    slug: 'production-ai-workflows-with-structured-outputs',
    title: 'Moving AI Features From Demo Prompts to Reliable Production Workflows',
    excerpt:
      'Why structured schemas, retrieval permission checks, and evaluation suites matter more than clever prompt wording.',
    category: 'AI Systems',
    publishedAt: '2026-11-04',
    readTime: '5 min read',
    authorName: 'Zenvisoft Engineering',
    authorRole: 'AI & Automation Practice',
    coverImageUrl:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    relatedServiceSlug: 'ai-process-automation',
    relatedServiceLabel: 'AI & Process Automation',
    sections: [
      {
        heading: 'Enforce runtime schema validation on every model response',
        paragraphs: [
          'Free-form text works well in chat demos, but operational workflows break when a downstream API receives malformed JSON or missing enum fields.',
          'Combining provider-level structured JSON outputs with strict Zod validation guarantees that either clean typed data enters your system or a predictable retry/fallback path runs.',
        ],
        bullets: [
          'Validate every extracted entity with strict TypeScript and Zod schemas.',
          'Route low-confidence classifications to a lightweight human review queue.',
          'Log model latency and token consumption per workflow step.',
        ],
      },
      {
        heading: 'Enforce document permissions before vector retrieval',
        paragraphs: [
          'When building internal RAG assistants, filtering access permissions after retrieval is brittle. Always filter vector searches by the authenticated user tenant and role metadata before chunks ever enter the model context window.',
        ],
      },
    ],
  },
  {
    slug: 'nextjs-app-router-performance-architecture',
    title: 'Keeping Next.js App Router Apps Fast as Teams and Data Grow',
    excerpt:
      'Practical patterns for Server Components, React cache deduplication, and zero-CLS layouts on content-heavy web apps.',
    category: 'Architecture',
    publishedAt: '2026-10-21',
    readTime: '7 min read',
    authorName: 'Zenvisoft Engineering',
    authorRole: 'Web Platform Team',
    coverImageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    relatedServiceSlug: 'custom-web-applications',
    relatedServiceLabel: 'Custom Web Applications',
    sections: [
      {
        heading: 'Keep interactive boundaries small and leaf-level',
        paragraphs: [
          'Marking an entire page wrapper with "use client" forces every library and data formatter below it into the client JavaScript bundle. Keeping layouts and data-fetching sections as Server Components while isolating only forms, filters, and carousels keeps hydration lean.',
        ],
        bullets: [
          'Deduplicate shared server reads across metadata and pages with React cache().',
          'Return lean, serializable DTOs instead of raw ORM documents to client components.',
          'Reserve explicit image dimensions on headers and cards to eliminate layout shift.',
        ],
      },
      {
        heading: 'Stream independent dashboard panels with Suspense',
        paragraphs: [
          'Rather than blocking an entire console route on the slowest aggregation query, wrapping independent summary cards in Suspense boundaries lets navigation and quick actions appear immediately.',
        ],
      },
    ],
  },
  {
    slug: 'design-systems-that-bridge-figma-and-tailwind',
    title: 'Building Design Systems That Stay In Sync Across Figma and Code',
    excerpt:
      'How shared naming conventions, accessible focus tokens, and component primitives speed up both design and frontend shipping.',
    category: 'Product Design',
    publishedAt: '2026-10-08',
    readTime: '5 min read',
    authorName: 'Zenvisoft Design',
    authorRole: 'UI/UX & Design Systems',
    coverImageUrl:
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=900&q=80',
    relatedServiceSlug: 'ui-ux-design',
    relatedServiceLabel: 'UI/UX Design',
    sections: [
      {
        heading: 'Design tokens before one-off screens',
        paragraphs: [
          'When typography scales, surface elevation, and focus rings live in shared semantic tokens rather than ad-hoc hex values, designers and engineers stop debating pixel drift during sprint reviews.',
        ],
        bullets: [
          'Standardize button heights (minimum 44px-48px) and accessible focus rings globally.',
          'Design empty, loading, and validation error states alongside the happy path.',
          'Pair Figma variable names directly with Tailwind v4 @theme tokens.',
        ],
      },
      {
        heading: 'Prototype edge cases early',
        paragraphs: [
          'Testing long multi-line headings, narrow 360px mobile viewports, and missing images directly in clickable prototypes prevents costly UI rework mid-build.',
        ],
      },
    ],
  },
];

export function getAllBlogArticles(): readonly BlogArticle[] {
  return BLOG_ARTICLES;
}

export function getBlogArticleBySlug(slug: string): BlogArticle | null {
  const normalized = slug?.trim().toLowerCase();
  if (!normalized) return null;
  return BLOG_ARTICLES.find((article) => article.slug === normalized) ?? null;
}

export function getRelatedBlogArticles(
  currentSlug: string,
  limit = 3
): BlogArticle[] {
  const normalized = currentSlug?.trim().toLowerCase();
  return BLOG_ARTICLES.filter((article) => article.slug !== normalized).slice(
    0,
    Math.max(1, limit)
  );
}

